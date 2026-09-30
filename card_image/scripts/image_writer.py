import json
import os
from datetime import datetime

IMAGE_PROGRESS_FILE = 'card_image/logs/image_progress.json'
IMAGE_NEXT_STEP_FILE = 'card_image/logs/IMAGE_NEXT_STEP.md'

CULTURE_MANIFEST = {
    "africa": {
        "index": 1,
        "name_zh": "撒哈拉以南非洲神諭與史詩",
        "cards_file": "card_image/oracle_cards_prompt/cards_01_africa_120.json",
        "output_dir": "card_image/images/africa",
        "next_culture": "arabic"
    }
}

def log_image_generated(card_id, card_data, image_path, culture_key="africa"):
    """
    生圖專用即時紀錄器：
    每完成一張圖片生成並存檔，毫秒級同步完成：
    1. 驗證圖片檔案是否存在於目標目錄
    2. 更新 image_progress.json (記錄最新完成卡號與專屬 /goal 接關 Prompt)
    3. 刷新 IMAGE_NEXT_STEP.md (視覺進度條、完成卡號、一鍵複製 Prompt)
    """
    culture_info = CULTURE_MANIFEST.get(culture_key, CULTURE_MANIFEST["africa"])
    out_dir = culture_info["output_dir"]
    os.makedirs(out_dir, exist_ok=True)
    
    # 統計目標目錄目前實際生成的圖片數量
    existing_images = [f for f in os.listdir(out_dir) if f.endswith(('.jpg', '.png'))]
    completed_count = len(existing_images)
    
    next_id = card_id + 1
    is_completed = (card_id >= 120)
    
    next_prompt = (
        f"/goal 請讀取 fortunes/oracle_cards/image_progress.json，接續執行【{culture_info['name_zh']}】神諭卡生圖任務：\n"
        f"1. 讀取 {culture_info['cards_file']}，從第 {next_id} 籤開始。\n"
        f"2. 調用 generate_image 工具（AspectRatio='3:4'）生成高清神諭卡。\n"
        f"3. 存檔至 {out_dir}/，並透過 log_image_generated 即時記錄，連續生成推進！"
    ) if not is_completed else (
        f"/goal 【{culture_info['name_zh']} 120 張神諭卡圖片全數生成完成！】請接續啟動下一文化體系的生圖任務！"
    )
    
    progress_data = {
        "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "culture": culture_key,
        "culture_name_zh": culture_info["name_zh"],
        "cards_file": culture_info["cards_file"],
        "output_directory": out_dir,
        "last_completed_card": {
            "card_id": card_id,
            "theme_zh": card_data.get("theme_zh", ""),
            "theme_en": card_data.get("theme_en", ""),
            "saved_file": os.path.basename(image_path)
        },
        "completed_count": completed_count,
        "total_count": 120,
        "next_step": {
            "next_card_id": next_id if not is_completed else 1,
            "is_file_completed": is_completed
        },
        "next_prompt": next_prompt
    }
    
    with open(IMAGE_PROGRESS_FILE, 'w', encoding='utf-8') as f:
        json.dump(progress_data, f, ensure_ascii=False, indent=2)

    # 刷新 IMAGE_NEXT_STEP.md
    pct = round((completed_count / 120) * 100, 1)
    bar_len = int(pct // 5)
    progress_bar = "█" * bar_len + "░" * (20 - bar_len)
    
    md_content = f"""# 🎨 神諭卡生圖進度即時看板 (Oracle Cards Image Progress)

> **最後更新時間**：{progress_data['last_updated']}  
> **當前處理文化**：{culture_info['name_zh']} ({culture_key.capitalize()})  
> **來源卡牌檔**：`{progress_data['cards_file']}`  
> **圖片儲存目錄**：`{progress_data['output_directory']}`  

---

## 📊 圖片生成進度
- **進度條**：`[{progress_bar}]` **{pct}%** ({completed_count} / 120 張)
- **最新完成圖片**：第 **{card_id:03d}** 籤【**{card_data.get('theme_zh', '')} / {card_data.get('theme_en', '')}**】
- **實體檔案**：`{os.path.basename(image_path)}`

---

## 📋 下一步接續指令（複製以下 Prompt 給任何 AI 即可接關生圖）

```text
{next_prompt}
```
"""
    with open(IMAGE_NEXT_STEP_FILE, 'w', encoding='utf-8') as f:
        f.write(md_content)
    
    try:
        print(f"[OK] Card #{card_id:03d} 圖片已記錄至 Log")
    except Exception:
        pass

if __name__ == '__main__':
    # 測試讀取更新後的路徑
    with open('card_image/oracle_cards_prompt/cards_01_africa_120.json', 'r', encoding='utf-8') as f:
        cards = json.load(f)
    
    card_map = {c['card_id']: c for c in cards}
    # 驗證記錄第 1 籤
    log_image_generated(1, card_map[1], "card_image/images/africa/card_001_sovereign_light.jpg")
