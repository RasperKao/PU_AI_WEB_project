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
    },
    "egyptian": {
        "index": 4,
        "name_zh": "古埃及神祇與死者之書",
        "source": "fortunes/oracle_egyptian_120.json",
        "target": "fortunes/oracle_cards/cards_04_egyptian_120.json",
        "next_culture": "english"
    },
    "english": {
        "index": 5,
        "name_zh": "英格蘭與凱爾特神話",
        "source": "fortunes/oracle_english_120.json",
        "target": "fortunes/oracle_cards/cards_05_english_120.json",
        "next_culture": "french"
    },
    "french": {
        "index": 6,
        "name_zh": "法蘭西中世紀與啟蒙",
        "source": "fortunes/oracle_french_120.json",
        "target": "fortunes/oracle_cards/cards_06_french_120.json",
        "next_culture": "german"
    },
    "german": {
        "index": 7,
        "name_zh": "日耳曼與北歐英雄傳說",
        "source": "fortunes/oracle_german_120.json",
        "target": "fortunes/oracle_cards/cards_07_german_120.json",
        "next_culture": "grecolatin"
    },
    "grecolatin": {
        "index": 8,
        "name_zh": "希臘羅馬神話與哲學",
        "source": "fortunes/oracle_grecolatin_120.json",
        "target": "fortunes/oracle_cards/cards_08_grecolatin_120.json",
        "next_culture": "inca_quechua"
    },
    "inca_quechua": {
        "index": 9,
        "name_zh": "印加克丘亞安地斯文明",
        "source": "fortunes/oracle_inca_quechua_120.json",
        "target": "fortunes/oracle_cards/cards_09_inca_quechua_120.json",
        "next_culture": "indigenous_taiwan"
    },
    "indigenous_taiwan": {
        "index": 10,
        "name_zh": "台灣原住民族神話信仰",
        "source": "fortunes/oracle_indigenous_taiwan_120.json",
        "target": "fortunes/oracle_cards/cards_10_indigenous_taiwan_120.json",
        "next_culture": "italian"
    },
    "italian": {
        "index": 11,
        "name_zh": "義大利文藝復興與古羅馬",
        "source": "fortunes/oracle_italian_120.json",
        "target": "fortunes/oracle_cards/cards_11_italian_120.json",
        "next_culture": "japanese"
    },
    "japanese": {
        "index": 12,
        "name_zh": "日本神道與平安古風",
        "source": "fortunes/oracle_japanese_120.json",
        "target": "fortunes/oracle_cards/cards_12_japanese_120.json",
        "next_culture": "mesoamerica"
    },
    "mesoamerica": {
        "index": 13,
        "name_zh": "中美洲阿茲特克與馬雅",
        "source": "fortunes/oracle_mesoamerica_120.json",
        "target": "fortunes/oracle_cards/cards_13_mesoamerica_120.json",
        "next_culture": "persian"
    },
    "persian": {
        "index": 14,
        "name_zh": "波斯拜火教與蘇菲密契",
        "source": "fortunes/oracle_persian_120.json",
        "target": "fortunes/oracle_cards/cards_14_persian_120.json",
        "next_culture": "russian"
    },
    "russian": {
        "index": 15,
        "name_zh": "斯拉夫神話與俄羅斯民俗",
        "source": "fortunes/oracle_russian_120.json",
        "target": "fortunes/oracle_cards/cards_15_russian_120.json",
        "next_culture": "sanskrit"
    },
    "sanskrit": {
        "index": 16,
        "name_zh": "印度梵文吠陀與奧義書",
        "source": "fortunes/oracle_sanskrit_120.json",
        "target": "fortunes/oracle_cards/cards_16_sanskrit_120.json",
        "next_culture": "spanish"
    },
    "spanish": {
        "index": 17,
        "name_zh": "西班牙與安達盧西亞",
        "source": "fortunes/oracle_spanish_120.json",
        "target": "fortunes/oracle_cards/cards_17_spanish_120.json",
        "next_culture": None
    }
}

def append_card(card_data, culture_key="chinese"):
    """
    通用型逐首即時寫入核心：
    每產出一首神諭卡，毫秒級同步完成：
    1. 附加寫入對應文化的 cards_xx.json 陣列
    2. 即時更新 progress.json (含 /goal 自動接關 Prompt)
    3. 即時刷新 NEXT_STEP.md (含視覺進度條與卡牌資訊)
    """
    culture_info = CULTURE_MANIFEST.get(culture_key, CULTURE_MANIFEST["chinese"])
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
    next_culture_key = culture_info.get("next_culture")
    next_culture_info = CULTURE_MANIFEST.get(next_culture_key) if next_culture_key else None
    
    if not is_completed:
        next_prompt = (
            f"/goal 請讀取 fortunes/oracle_cards/progress.json 與 oracle_cards_plan.md，接續執行【{culture_info['name_zh']}】神諭牌卡任務：\n"
            f"1. 讀取 {culture_info['source']} 的第 {next_id} 籤開始。\n"
            f"2. 保持【空靈魔幻寫實】風格，提煉 theme_zh、theme_en、affirmation、visual_scene 與 image_prompt。\n"
            f"3. 逐首即時寫入 {cards_file} 並同步更新 progress.json 與 NEXT_STEP.md，直至 120 籤完成！"
        )
    elif next_culture_info:
        next_prompt = (
            f"/goal 請讀取 fortunes/oracle_cards/progress.json 與 oracle_cards_plan.md，啟動第 {next_culture_info['index']:02d} 順位【{next_culture_info['name_zh']}篇】神諭牌卡建置任務：\n"
            f"1. 讀取 {next_culture_info['source']}（共 120 籤）。\n"
            f"2. 保持【空靈魔幻寫實】風格，深度融入該文化獨特神話與哲學意象，親自逐首提煉 theme_zh、theme_en、affirmation、visual_scene 與 image_prompt。\n"
            f"3. 逐首即時寫入 {next_culture_info['target']}，同步更新 progress.json、NEXT_STEP.md 與 oracle_cards_plan.md，一口氣推進完成 120 籤！"
        )
    else:
        next_prompt = "🎉 全 17 個世界文化體系共 2,040 首神諭卡已全數建置完成！"
    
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
            "is_file_completed": is_completed,
            "next_culture": next_culture_key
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
> **當前處理文化**：第 {culture_info['index']:02d} 順位·{culture_info['name_zh']} ({culture_key})  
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
        print(f"[OK] {culture_key.capitalize()} Card #{card_id:03d} 【{card_data['theme_zh']} / {card_data['theme_en']}】已寫入")
    except Exception:
        pass
