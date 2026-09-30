import json
import os
from datetime import datetime

PROGRESS_FILE = 'fortunes/oracle_cards/progress.json'
NEXT_STEP_FILE = 'fortunes/oracle_cards/NEXT_STEP.md'

CULTURE_MANIFEST = {
    "africa": {
        "index": 1,
        "name_zh": "撒哈拉以南非洲神諭與史詩",
        "source": "fortunes/oracle_africa_120.json",
        "target": "fortunes/oracle_cards/cards_01_africa_120.json",
        "next_culture": "arabic"
    },
    "arabic": {
        "index": 2,
        "name_zh": "阿拉伯與伊斯蘭哲學文學",
        "source": "fortunes/oracle_arabic_120.json",
        "target": "fortunes/oracle_cards/cards_02_arabic_120.json",
        "next_culture": "chinese"
    },
    "chinese": {
        "index": 3,
        "name_zh": "中華道釋儒與易經哲學",
        "source": "fortunes/oracle_chinese_120.json",
        "target": "fortunes/oracle_cards/cards_03_chinese_120.json",
        "next_culture": "egyptian"
    }
}

def append_card(card_data, culture_key="arabic"):
    """
    通用型逐首即時寫入核心：
    每產出一首神諭卡，毫秒級同步完成：
    1. 附加寫入對應文化的 cards_xx.json 陣列
    2. 即時更新 progress.json (含 /goal 自動接關 Prompt)
    3. 即時刷新 NEXT_STEP.md (含視覺進度條與卡牌資訊)
    """
    culture_info = CULTURE_MANIFEST.get(culture_key, CULTURE_MANIFEST["arabic"])
    cards_file = culture_info["target"]
    
    if os.path.exists(cards_file):
        with open(cards_file, 'r', encoding='utf-8') as f:
            try:
                cards = json.load(f)
            except Exception:
                cards = []
    else:
        cards = []
    
    # 檢查是否已存在，若存在則更新，否則加入
    existing_idx = next((i for i, c in enumerate(cards) if c['card_id'] == card_data['card_id']), None)
    if existing_idx is not None:
        cards[existing_idx] = card_data
    else:
        cards.append(card_data)
    
    with open(cards_file, 'w', encoding='utf-8') as f:
        json.dump(cards, f, ensure_ascii=False, indent=2)
    
    # 即時更新 progress.json
    card_id = card_data['card_id']
    next_id = card_id + 1
    is_completed = (len(cards) >= 120)
    
    next_prompt = (
        f"/goal 請讀取 fortunes/oracle_cards/progress.json 與 oracle_cards_plan.md，接續執行【{culture_info['name_zh']}】神諭牌卡任務：\n"
        f"1. 讀取 {culture_info['source']} 的第 {next_id} 籤開始。\n"
        f"2. 保持【空靈魔幻寫實】風格，提煉 theme_zh、theme_en、affirmation、visual_scene 與 image_prompt。\n"
        f"3. 逐首即時寫入 {cards_file} 並同步更新 progress.json 與 NEXT_STEP.md，直至 120 籤完成！"
    ) if not is_completed else (
        f"/goal 【{culture_info['name_zh']} 120 籤已全數完成！】請接續讀取下一文化體系檔案，啟動下一順位神諭卡建置！"
    )
    
    progress_data = {
        "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "culture": culture_key,
        "culture_name_zh": culture_info["name_zh"],
        "source_file": culture_info["source"],
        "target_file": cards_file,
        "completed_count": len(cards),
        "total_count": 120,
        "last_completed_card": {
            "card_id": card_id,
            "theme_zh": card_data["theme_zh"],
            "theme_en": card_data["theme_en"]
        },
        "next_step": {
            "next_card_id": next_id if not is_completed else 1,
            "is_file_completed": is_completed
        },
        "next_prompt": next_prompt
    }
    with open(PROGRESS_FILE, 'w', encoding='utf-8') as f:
        json.dump(progress_data, f, ensure_ascii=False, indent=2)

    # 即時更新 NEXT_STEP.md
    pct = round((len(cards) / 120) * 100, 1)
    bar_len = int(pct // 5)
    progress_bar = "█" * bar_len + "░" * (20 - bar_len)
    
    md_content = f"""# 🌟 神諭牌卡建置即時進度看板 (Oracle Cards Progress)

> **最後更新時間**：{progress_data['last_updated']}  
> **當前處理文化**：{culture_info['name_zh']} ({culture_key.capitalize()})  
> **來源檔案**：`{progress_data['source_file']}`  
> **輸出檔案**：`{progress_data['target_file']}`  

---

## 📊 即時進度
- **進度條**：`[{progress_bar}]` **{pct}%** ({len(cards)} / 120 籤)
- **最新完成牌卡**：第 **{card_id:03d}** 籤【**{card_data['theme_zh']} / {card_data['theme_en']}**】
- **箴言預覽**：*{card_data['affirmation']}*

---

## 📋 下一步接續指令（複製以下 Prompt 給任何 AI 即可接關）

```text
{next_prompt}
```
"""
    with open(NEXT_STEP_FILE, 'w', encoding='utf-8') as f:
        f.write(md_content)
    
    try:
        print(f"[OK] Card #{card_id:03d} 【{card_data['theme_zh']} / {card_data['theme_en']}】已寫入並更新 Log")
    except Exception:
        pass
