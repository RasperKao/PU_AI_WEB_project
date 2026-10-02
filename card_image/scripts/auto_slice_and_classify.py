import os
import sys
import glob
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from threading import Lock
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = "card_image"
IMAGES_ALL_DIR = os.path.join(BASE_DIR, "images_all")
IMAGES_OUT_DIR = os.path.join(BASE_DIR, "images")
PROMPT_DIR = os.path.join(BASE_DIR, "oracle_cards_prompt")

# 17 大文化 JSON 映射
CULTURE_MAP = {
    "africa": "cards_01_africa_120.json",
    "arabic": "cards_02_arabic_120.json",
    "chinese": "cards_03_chinese_120.json",
    "egyptian": "cards_04_egyptian_120.json",
    "english": "cards_05_english_120.json",
    "french": "cards_06_french_120.json",
    "german": "cards_07_german_120.json",
    "grecolatin": "cards_08_grecolatin_120.json",
    "inca_quechua": "cards_09_inca_quechua_120.json",
    "indigenous_taiwan": "cards_10_indigenous_taiwan_120.json",
    "italian": "cards_11_italian_120.json",
    "japanese": "cards_12_japanese_120.json",
    "mesoamerica": "cards_13_mesoamerica_120.json",
    "persian": "cards_14_persian_120.json",
    "russian": "cards_15_russian_120.json",
    "sanskrit": "cards_16_sanskrit_120.json",
    "spanish": "cards_17_spanish_120.json"
}

print_lock = Lock()

def safe_print(*args, **kwargs):
    with print_lock:
        print(*args, **kwargs)

def load_culture_cards(culture_key):
    """讀取文化對應的 120 張卡牌資料"""
    json_name = CULTURE_MAP.get(culture_key)
    if not json_name:
        return {}
    json_path = os.path.join(PROMPT_DIR, json_name)
    if not os.path.exists(json_path):
        return {}
    with open(json_path, 'r', encoding='utf-8') as f:
        cards = json.load(f)
    return {c['card_id']: c for c in cards}

def extract_set_index(filename):
    """
    從檔名中精準擷取組別編號 (1 ~ 30)
    支援格式範例:
      - 01.jpg, 1.jpg, 05.png
      - set01.jpg, set_02.jpg, set-3.png
      - grid01.jpg, grid_10.jpg
      - africa_01.jpg
    """
    stem = os.path.splitext(filename)[0].lower()
    
    # 1. 優先尋找帶前綴的組別: set01, set_01, grid01 等
    m = re.search(r'(?:set|grid|group|part)[-_]?([0-9]{1,2})', stem)
    if m:
        val = int(m.group(1))
        if 1 <= val <= 30:
            return val
            
    # 2. 如果檔名全為純數字: 01, 1, 28
    if stem.isdigit():
        val = int(stem)
        if 1 <= val <= 30:
            return val
            
    # 3. 搜尋檔名末尾或底線後的數字: africa_01 -> 1
    m = re.search(r'(?:^|[\D_-])([0-9]{1,2})(?:[\D_-]|$)', stem)
    if m:
        val = int(m.group(1))
        if 1 <= val <= 30:
            return val
            
    return None

def slice_sheet_adaptive(im, padding=1):
    """
    高精度自適應投影尋界演算法 (Adaptive Projection Slicing)
    1. 取樣大圖邊緣背景亮度，動態決定閥值，過濾環境漸層與淡灰陰影
    2. 在 25%, 50%, 75% 附近動態尋找像素谷底 (間隔裂隙)，杜絕等分切刀削邊
    3. 各卡牌精確抓取 (x0, y0, x1, y1) 邊界，完全去除多餘白邊
    """
    w, h = im.size
    gray = im.convert('L')
    
    # 1. 取樣四角及邊緣背景亮度
    corners = [
        gray.getpixel((0, 0)), gray.getpixel((w-1, 0)),
        gray.getpixel((0, h-1)), gray.getpixel((w-1, h-1)),
        gray.getpixel((w//2, 0)), gray.getpixel((w//2, h-1))
    ]
    bg_val = sum(corners) / len(corners)
    
    # 動態閾值：低於背景一定亮度視為卡牌主體或金框 (避開 RGB 230~238 的微弱投影)
    th = max(200, min(236, bg_val - 20))
    
    # 2. 高速二值化 (Pillow C 語言查表)
    mask = gray.point(lambda p: 255 if p < th else 0)
    data = mask.load()
    
    # 3. 計算垂直列投影
    col_counts = [sum(1 for y in range(h) if data[x, y] > 0) for x in range(w)]
    
    # 4. 在 ~25%, ~50%, ~75% 附近搜尋三條最佳分割線 (谷底)
    split_points = [0]
    for target_ratio in [0.25, 0.50, 0.75]:
        target_x = int(w * target_ratio)
        search_radius = int(w * 0.08)
        best_x = target_x
        min_c = 999999
        for x in range(target_x - search_radius, target_x + search_radius):
            if 0 <= x < w and col_counts[x] < min_c:
                min_c = col_counts[x]
                best_x = x
        split_points.append(best_x)
    split_points.append(w)
    
    # 5. 針對 4 個卡槽分別取精確邊界，並自動剔除邊界雜字、Prompt 殘留或黑條
    cards = []
    for idx in range(4):
        x_start = split_points[idx]
        x_end = split_points[idx+1]
        
        card_mask = mask.crop((x_start, 0, x_end, h))
        slot_data = card_mask.load()
        sw, sh = card_mask.size
        
        # 尋找卡牌主體的垂直連續區間 (排除隔著白邊的底部雜字或頂部黑條)
        row_counts = [sum(1 for x in range(sw) if slot_data[x, y] > 0) for y in range(sh)]
        segments = []
        in_seg = False
        seg_start = 0
        for y in range(sh):
            if row_counts[y] > 10 and not in_seg:
                in_seg = True
                seg_start = y
            elif row_counts[y] <= 2 and in_seg:
                in_seg = False
                segments.append((seg_start, y))
        if in_seg:
            segments.append((seg_start, sh))
            
        if segments:
            # 卡牌主體必然是高度最大的區塊 (通常 > 180px)
            main_y0, main_y1 = max(segments, key=lambda s: s[1] - s[0])
        else:
            main_y0, main_y1 = 0, sh

        # 在主卡牌區間內抓取精確邊界
        main_mask = mask.crop((x_start, main_y0, x_end, main_y1))
        bbox = main_mask.getbbox()
        if bbox:
            bx0, by0, bx1, by1 = bbox
            actual_x0 = max(0, x_start + bx0 - padding)
            actual_y0 = max(0, main_y0 + by0 - padding)
            actual_x1 = min(w, x_start + bx1 + padding)
            actual_y1 = min(h, main_y0 + by1 + padding)
        else:
            actual_x0, actual_y0, actual_x1, actual_y1 = x_start, main_y0, x_end, main_y1
            
        cropped = im.crop((actual_x0, actual_y0, actual_x1, actual_y1))
        cards.append(cropped)
        
    return cards

def process_single_sheet_task(task_args):
    """
    單一大圖多執行緒處理任務
    """
    image_path, culture_key, card_map, set_idx, overwrite_mode = task_args
    filename = os.path.basename(image_path)
    start_card_id = (set_idx - 1) * 4 + 1
    end_card_id = start_card_id + 3
    
    out_dir = os.path.join(IMAGES_OUT_DIR, culture_key)
    os.makedirs(out_dir, exist_ok=True)
    
    # 檢查是否 4 張卡牌皆已存在且非覆蓋模式
    need_process = overwrite_mode
    if not need_process:
        for idx in range(4):
            target_cid = start_card_id + idx
            card_info = card_map.get(target_cid)
            if card_info:
                theme_slug = re.sub(r'[^a-zA-Z0-9]+', '_', card_info['theme_en']).strip('_').lower()
                out_filename = f"card_{target_cid:03d}_{theme_slug}.jpg"
            else:
                out_filename = f"card_{target_cid:03d}_unknown.jpg"
            save_path = os.path.join(out_dir, out_filename)
            if not os.path.exists(save_path):
                need_process = True
                break
                
    if not need_process:
        return {
            "culture": culture_key,
            "filename": filename,
            "saved": 0,
            "skipped": 4,
            "status": "all_skipped"
        }
        
    try:
        im = Image.open(image_path)
        im.load()
    except Exception as e:
        safe_print(f"❌ 無法讀取大圖 [{culture_key}] {filename}: {e}")
        return {"culture": culture_key, "filename": filename, "saved": 0, "skipped": 0, "error": str(e)}

    # 執行高精度自適應尋界切圖
    cards_cropped = slice_sheet_adaptive(im)
    
    saved_count = 0
    skipped_count = 0
    details = []
    
    for idx in range(4):
        target_cid = start_card_id + idx
        card_info = card_map.get(target_cid)
        
        if card_info:
            theme_slug = re.sub(r'[^a-zA-Z0-9]+', '_', card_info['theme_en']).strip('_').lower()
            out_filename = f"card_{target_cid:03d}_{theme_slug}.jpg"
        else:
            out_filename = f"card_{target_cid:03d}_unknown.jpg"
            
        save_path = os.path.join(out_dir, out_filename)
        file_exists = os.path.exists(save_path)
        
        if file_exists and not overwrite_mode:
            skipped_count += 1
            continue
            
        card_img = cards_cropped[idx]
        card_img.save(save_path, quality=95)
        saved_count += 1
        details.append(f"#{target_cid:03d} ({card_img.size[0]}x{card_img.size[1]})")

    detail_str = ", ".join(details) if details else "全部已略過"
    action = "更新" if overwrite_mode else "新切"
    safe_print(f"✨ [{culture_key:12s}] {filename} -> 第 {set_idx:02d} 組 {action}完成: {detail_str}")

    return {
        "culture": culture_key,
        "filename": filename,
        "saved": saved_count,
        "skipped": skipped_count,
        "status": "success"
    }

def scan_and_process_all():
    overwrite_mode = '--overwrite' in sys.argv or '-f' in sys.argv
    
    # 執行緒數量參數解析 (--threads N 或預設)
    num_threads = min(32, (os.cpu_count() or 4) * 2)
    for i, arg in enumerate(sys.argv):
        if arg in ('--threads', '-t') and i + 1 < len(sys.argv):
            try:
                num_threads = int(sys.argv[i + 1])
            except ValueError:
                pass

    mode_text = "【強制覆蓋模式】" if overwrite_mode else "【安全保護模式 (已存在則跳過)】"
    
    print("=" * 72)
    print(f"🚀 神諭卡高精度智慧投影尋界裁切機器人 (多執行緒加速版) {mode_text}")
    print(f"⚡ 啟用執行緒數: {num_threads} 條並行線程")
    print("=" * 72)
    
    start_time = time.time()
    
    # 1. 收集所有文化與大圖任務
    culture_cards_cache = {}
    tasks = []
    
    culture_dirs = [d for d in os.listdir(IMAGES_ALL_DIR) if os.path.isdir(os.path.join(IMAGES_ALL_DIR, d))]
    
    for culture in sorted(culture_dirs):
        culture_dir = os.path.join(IMAGES_ALL_DIR, culture)
        images = [os.path.join(culture_dir, f) for f in os.listdir(culture_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
        
        if not images:
            continue
            
        card_map = load_culture_cards(culture)
        if not card_map:
            safe_print(f"⚠️ 找不到 {culture} 的卡牌 JSON 資料庫，跳過。")
            continue
            
        culture_cards_cache[culture] = card_map
        images.sort()
        
        for img_path in images:
            # 略過 0 位元組的佔位檔
            if os.path.getsize(img_path) == 0:
                continue
                
            filename = os.path.basename(img_path)
            set_idx = extract_set_index(filename)
            if set_idx is None:
                safe_print(f"⚠️ 無法辨識檔名 [{filename}] 組別編號，跳過。")
                continue
                
            tasks.append((img_path, culture, card_map, set_idx, overwrite_mode))

    print(f"📋 共搜集到 {len(tasks)} 張 1x4 大圖待處理，開始多執行緒並行切圖...\n")
    
    total_images_processed = 0
    total_cards_saved = 0
    total_cards_skipped = 0
    
    # 2. 多執行緒並行處理
    with ThreadPoolExecutor(max_workers=num_threads) as executor:
        futures = {executor.submit(process_single_sheet_task, task): task for task in tasks}
        for future in as_completed(futures):
            res = future.result()
            if res.get("status") in ("success", "all_skipped"):
                total_images_processed += 1
                total_cards_saved += res.get("saved", 0)
                total_cards_skipped += res.get("skipped", 0)

    elapsed = time.time() - start_time

    print("\n" + "=" * 72)
    print(f"🎉 任務圓滿完成！總耗時: {elapsed:.2f} 秒")
    print(f"   📸 掃描處理: {total_images_processed} 張 1x4 大圖")
    print(f"   ✨ 新增/更新: {total_cards_saved} 張獨立卡牌")
    print(f"   ⏭️ 略過已存在: {total_cards_skipped} 張卡牌")
    if total_cards_skipped > 0 and not overwrite_mode:
        print("   💡 若想用新演算法強制重新切圖覆蓋舊圖，請加上 --overwrite 或 -f 參數！")
    print("=" * 72)

if __name__ == '__main__':
    scan_and_process_all()

