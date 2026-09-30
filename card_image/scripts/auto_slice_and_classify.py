import os
import sys
import glob
import json
import re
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

def crop_and_trim_card(cell_img, white_threshold=240, padding=2):
    """智慧四向緊縮去白邊演算法 (移植自 cut_photo.html)"""
    cw, ch = cell_img.size
    pixels = cell_img.load()
    
    min_x, max_x = cw, 0
    min_y, max_y = ch, 0
    
    for y in range(ch):
        for x in range(cw):
            r, g, b = pixels[x, y][:3]
            # 判斷是否為非白色像素（卡牌邊框與內容）
            if r < white_threshold or g < white_threshold or b < white_threshold:
                if x < min_x: min_x = x
                if x > max_x: max_x = x
                if y < min_y: min_y = y
                if y > max_y: max_y = y
                
    if min_x >= max_x or min_y >= max_y:
        return cell_img
        
    min_x = max(0, min_x - padding)
    min_y = max(0, min_y - padding)
    max_x = min(cw, max_x + padding)
    max_y = min(ch, max_y + padding)
    
    return cell_img.crop((min_x, min_y, max_x, max_y))

def process_single_sheet_by_rule(image_path, culture_key, card_map, set_idx, overwrite_mode=False):
    """
    方式二：純規則邏輯裁切與分類（100% 免 AI、免 API Key、零配額限制、極速）
    """
    filename = os.path.basename(image_path)
    start_card_id = (set_idx - 1) * 4 + 1
    end_card_id = start_card_id + 3
    
    print(f"\n⚡ [免 AI 規則模式] 處理大圖: [{culture_key}] {filename} -> 對應第 {set_idx:02d} 組 (卡牌 #{start_card_id:03d} ~ #{end_card_id:03d})")
    
    # 載入 1x4 大圖
    im = Image.open(image_path)
    w, h = im.size
    chunk_w = w / 4.0
    
    out_dir = os.path.join(IMAGES_OUT_DIR, culture_key)
    os.makedirs(out_dir, exist_ok=True)
    
    saved_count = 0
    skipped_count = 0
    
    for idx in range(4):
        target_cid = start_card_id + idx
        card_info = card_map.get(target_cid)
        
        if card_info:
            theme_slug = re.sub(r'[^a-zA-Z0-9]+', '_', card_info['theme_en']).strip('_').lower()
            out_filename = f"card_{target_cid:03d}_{theme_slug}.jpg"
            title_display = f"{card_info['theme_en']} ({card_info.get('theme_zh', '')})"
        else:
            out_filename = f"card_{target_cid:03d}_unknown.jpg"
            title_display = "未知標題"
            
        save_path = os.path.join(out_dir, out_filename)
        file_exists = os.path.exists(save_path)
        
        # 同名覆蓋機制檢查
        if file_exists and not overwrite_mode:
            print(f"  ⏭️ [卡牌 {idx+1}] {out_filename} 已存在，略過切圖 (使用 --overwrite 可強制覆蓋)")
            skipped_count += 1
            continue
            
        # 水平等分四等分裁切
        x0 = int(idx * chunk_w)
        x1 = int((idx + 1) * chunk_w)
        cell = im.crop((x0, 0, x1, h))
        
        # 智慧去白邊
        card_cropped = crop_and_trim_card(cell)
        
        # 存檔
        card_cropped.save(save_path, quality=95)
        action_label = "覆蓋更新" if file_exists else "新切存檔"
        print(f"  ✨ [卡牌 {idx+1}] #{target_cid:03d} {title_display}")
        print(f"     -> 已{action_label}: {out_filename} (尺寸: {card_cropped.size})")
        saved_count += 1
        
    return saved_count, skipped_count

def scan_and_process_all():
    overwrite_mode = '--overwrite' in sys.argv or '-f' in sys.argv
    mode_text = "【強制覆蓋模式】" if overwrite_mode else "【安全保護模式 (已存在則跳過)】"
    
    print("=" * 68)
    print(f"⚡ 神諭卡全自動極速裁切與命名機器人 (純規則免 AI 模式) {mode_text}")
    print("=" * 68)
    
    total_images_processed = 0
    total_cards_saved = 0
    total_cards_skipped = 0
    
    culture_dirs = [d for d in os.listdir(IMAGES_ALL_DIR) if os.path.isdir(os.path.join(IMAGES_ALL_DIR, d))]
    
    for culture in sorted(culture_dirs):
        culture_dir = os.path.join(IMAGES_ALL_DIR, culture)
        images = [os.path.join(culture_dir, f) for f in os.listdir(culture_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
        
        if not images:
            continue
            
        print(f"\n📂 掃描到文化分類【{culture}】，共有 {len(images)} 張 1x4 大圖待處理...")
        card_map = load_culture_cards(culture)
        if not card_map:
            print(f"⚠️ 找不到 {culture} 的卡牌 JSON 資料庫，跳過。")
            continue
            
        # 依照檔名排序處理
        images.sort()
        
        for img_path in images:
            # 若為 0 位元組的佔位檔，自動跳過
            if os.path.getsize(img_path) == 0:
                continue

            filename = os.path.basename(img_path)
            set_idx = extract_set_index(filename)
            
            if set_idx is None:
                print(f"\n⚠️ 無法從檔名 [{filename}] 辨識組別編號 (請命名為 01.jpg, 02.jpg ... 或 set01.jpg)，跳過此圖。")
                continue
                
            saved, skipped = process_single_sheet_by_rule(
                image_path=img_path,
                culture_key=culture,
                card_map=card_map,
                set_idx=set_idx,
                overwrite_mode=overwrite_mode
            )
            
            if saved > 0 or skipped > 0:
                total_images_processed += 1
                total_cards_saved += saved
                total_cards_skipped += skipped
                
    print("\n" + "=" * 68)
    print(f"🎉 任務圓滿完成！共處理 {total_images_processed} 張 1x4 大圖")
    print(f"   ✨ 新增/更新: {total_cards_saved} 張獨立卡牌")
    print(f"   ⏭️ 略過已存在: {total_cards_skipped} 張卡牌")
    if total_cards_skipped > 0 and not overwrite_mode:
        print("   💡 若想用新圖強制重新切圖覆蓋舊圖，請加上 --overwrite 或 -f 參數！")
    print("=" * 68)

if __name__ == '__main__':
    scan_and_process_all()
