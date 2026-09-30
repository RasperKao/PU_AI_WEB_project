import os
import sys
import glob
import json
import re

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = "card_image"
JSON_DIR = os.path.join(BASE_DIR, "oracle_cards_prompt")
OUT_DIR = os.path.join(BASE_DIR, "web_gemini_prompt")

os.makedirs(OUT_DIR, exist_ok=True)

CULTURE_CONFIGS = {
    "cards_01_africa_120.json": {
        "out_file": "prompts_grid_01_africa.md",
        "num": "01",
        "key": "africa",
        "name_zh": "撒哈拉以南非洲神諭與史詩",
        "culture_desc": "Sub-Saharan African sacred mythology and ancestral epics",
        "border_style": "ornate gold-engraved African filigree borders",
        "font_style": "ancient African chiseled relief serif typography"
    },
    "cards_02_arabic_120.json": {
        "out_file": "prompts_grid_02_arabic.md",
        "num": "02",
        "key": "arabic",
        "name_zh": "阿拉伯與伊斯蘭哲學文學",
        "culture_desc": "Classical Arabic, Islamic sacred mysticism and Arabian desert epics",
        "border_style": "ornate Islamic arabesque geometric gold-filigree borders",
        "font_style": "ornamental Kufic-inspired Latin serif typography"
    },
    "cards_03_chinese_120.json": {
        "out_file": "prompts_grid_03_chinese.md",
        "num": "03",
        "key": "chinese",
        "name_zh": "中華道釋儒與易經哲學",
        "culture_desc": "Chinese Taoist, Buddhist, Confucian and I Ching sacred celestial aesthetics",
        "border_style": "ornate cinnabar lacquer and imperial Chinese gold filigree borders",
        "font_style": "refined Oriental brush-gold serif typography"
    },
    "cards_04_egyptian_120.json": {
        "out_file": "prompts_grid_04_egyptian.md",
        "num": "04",
        "key": "egyptian",
        "name_zh": "古埃及神祇與冥界之書",
        "culture_desc": "Ancient Egyptian sacred monumental mythology and temple mysticism",
        "border_style": "ornate pharaonic gold and lapis lazuli cartouche temple borders",
        "font_style": "monumental stone-chiseled hieroglyphic-style serif typography"
    },
    "cards_05_english_120.json": {
        "out_file": "prompts_grid_05_english.md",
        "num": "05",
        "key": "english",
        "name_zh": "英國與凱爾特神話文學",
        "culture_desc": "Arthurian legend, Celtic Avalon mysticism and British sacred nature folklore",
        "border_style": "ornate Celtic knotwork and antique gold manuscript borders",
        "font_style": "Arthurian Celtic uncial manuscript serif typography"
    },
    "cards_06_french_120.json": {
        "out_file": "prompts_grid_06_french.md",
        "num": "06",
        "key": "french",
        "name_zh": "法國中世紀與啟蒙哲學",
        "culture_desc": "French medieval romance, chivalric epics and Renaissance Enlightenment aesthetics",
        "border_style": "ornate French fleur-de-lis and Versailles gilded filigree borders",
        "font_style": "ornate Renaissance French gilded serif typography"
    },
    "cards_07_german_120.json": {
        "out_file": "prompts_grid_07_german.md",
        "num": "07",
        "key": "german",
        "name_zh": "北歐與日耳曼英雄史詩",
        "culture_desc": "Norse mythology, Germanic heroic legends and ancient Black Forest mysticism",
        "border_style": "ornate Nordic runic knotwork and forged iron-and-gold borders",
        "font_style": "Nordic runic chiseled stone warrior serif typography"
    },
    "cards_08_grecolatin_120.json": {
        "out_file": "prompts_grid_08_grecolatin.md",
        "num": "08",
        "key": "grecolatin",
        "name_zh": "古希臘與古羅馬神話哲學",
        "culture_desc": "Greco-Roman classical Olympian mythology, philosophy and sacred temples",
        "border_style": "ornate classical Greek meander key and Roman marble-and-gold borders",
        "font_style": "classical Roman Trajan monumental stone-carved serif typography"
    },
    "cards_09_inca_quechua_120.json": {
        "out_file": "prompts_grid_09_inca_quechua.md",
        "num": "09",
        "key": "inca_quechua",
        "name_zh": "印加帝國與安地斯山靈",
        "culture_desc": "Inca Andean sacred mountain cosmology, Sun God Inti and Pachamama mysticism",
        "border_style": "ornate stepped Andean chakana cross and hammered gold solar borders",
        "font_style": "Tiwanaku Andean stepped-geometric stone relief typography"
    },
    "cards_10_indigenous_taiwan_120.json": {
        "out_file": "prompts_grid_10_indigenous_taiwan.md",
        "num": "10",
        "key": "indigenous_taiwan",
        "name_zh": "台灣原住民族傳說與信仰",
        "culture_desc": "Taiwan Indigenous sacred mountain, ocean and ancestral tribal legends",
        "border_style": "ornate hundred-pacer snake motifs and tribal slate-and-gold borders",
        "font_style": "tribal slate-carved serpent relief woodcut serif typography"
    },
    "cards_11_italian_120.json": {
        "out_file": "prompts_grid_11_italian.md",
        "num": "11",
        "key": "italian",
        "name_zh": "義大利文藝復興與羅馬神話",
        "culture_desc": "Italian Renaissance high art, Roman imperial glory and Tuscan sacred landscapes",
        "border_style": "ornate Florentine gilded acanthus leaf and Roman triumphal borders",
        "font_style": "imperial Roman lapidary Trajan gilded serif typography"
    },
    "cards_12_japanese_120.json": {
        "out_file": "prompts_grid_12_japanese.md",
        "num": "12",
        "key": "japanese",
        "name_zh": "日本神道與大和幽玄哲學",
        "culture_desc": "Japanese Shinto kami, Yugen aesthetics and classical Yamato mythology",
        "border_style": "ornate urushi black-and-gold lacquer and sacred Shinto shimenawa borders",
        "font_style": "golden Shinto lacquer brush calligraphy Latin typography"
    },
    "cards_13_mesoamerica_120.json": {
        "out_file": "prompts_grid_13_mesoamerica.md",
        "num": "13",
        "key": "mesoamerica",
        "name_zh": "美洲馬雅與阿茲特克文明",
        "culture_desc": "Mesoamerican Mayan and Aztec celestial cosmology and sacred temple pyramids",
        "border_style": "ornate carved jade and feathered serpent Quetzalcoatl golden stone borders",
        "font_style": "ancient Mayan calendar stone-relief glyph typography"
    },
    "cards_14_persian_120.json": {
        "out_file": "prompts_grid_14_persian.md",
        "num": "14",
        "key": "persian",
        "name_zh": "波斯瑣羅亞斯德與蘇菲密契",
        "culture_desc": "Ancient Persian Zoroastrian sacred flame cosmology and Shahnameh royal epics",
        "border_style": "ornate Persepolis palace winged faravahar and turquoise-and-gold borders",
        "font_style": "royal Persepolis chiseled cuneiform-relief golden serif typography"
    },
    "cards_15_russian_120.json": {
        "out_file": "prompts_grid_15_russian.md",
        "num": "15",
        "key": "russian",
        "name_zh": "斯拉夫神話與俄羅斯童話",
        "culture_desc": "Slavic nature spirits, Firebird folklore and sacred Russian fairytale mysticism",
        "border_style": "ornate Russian folk wooden filigree and golden onion-dome arch borders",
        "font_style": "Old Cyrillic Vyaz-inspired ornamental folk serif typography"
    },
    "cards_16_sanskrit_120.json": {
        "out_file": "prompts_grid_16_sanskrit.md",
        "num": "16",
        "key": "sanskrit",
        "name_zh": "印度吠陀哲學與梵文神話",
        "culture_desc": "Ancient Vedic Sanskrit cosmology, Upanishadic mysticism and sacred temple deities",
        "border_style": "ornate sacred mandala and temple bronze-and-gold filigree borders",
        "font_style": "sacred Vedic Devanagari-inspired temple golden serif calligraphy"
    },
    "cards_17_spanish_120.json": {
        "out_file": "prompts_grid_17_spanish.md",
        "num": "17",
        "key": "spanish",
        "name_zh": "西班牙與安達魯西亞神話",
        "culture_desc": "Spanish Iberian mythology, Moorish Andalusian legends and El Camino mysticism",
        "border_style": "ornate Mudejar azulejo tilework and antique Spanish golden filigree borders",
        "font_style": "Mudejar Iberian antique forged-iron relief serif typography"
    }
}

def extract_core_scene(prompt):
    """從完整的 image_prompt 中提取精簡的核心場景描述"""
    s = re.sub(r'^(Ethereal magical realism,?\s*(vertical oracle card (art|painting|portrait|illustration)[\.\,]?)?\s*)', '', prompt, flags=re.I)
    s = re.sub(r'\s*(At the bottom center.*)$', '', s, flags=re.I)
    s = re.sub(r'\s*(Painterly realism.*)$', '', s, flags=re.I)
    s = re.sub(r'\s*(ornate [a-z0-9\-\, ]+(border|framing).*)$', '', s, flags=re.I)
    s = s.strip()
    
    # 提取前兩句
    sentences = [sent.strip() for sent in s.split('. ') if sent.strip()]
    if len(sentences) >= 2:
        core = '. '.join(sentences[:2])
    elif sentences:
        core = sentences[0]
    else:
        core = s
        
    core = core.rstrip('.')
    return core

def generate_markdown_for_culture(json_filename, config):
    json_path = os.path.join(JSON_DIR, json_filename)
    if not os.path.exists(json_path):
        print(f"❌ 找不到 JSON 檔案: {json_path}")
        return
        
    with open(json_path, 'r', encoding='utf-8') as f:
        cards = json.load(f)
        
    md_lines = []
    md_lines.append(f"# 🎨 {config['name_zh']} 1x4 橫向四並排神諭卡生圖 Prompt 清單")
    md_lines.append("")
    md_lines.append("> **使用說明**：")
    md_lines.append("> 1. 每次複製一組 `【Set XX】` 的完整英文 Prompt 貼入 **網頁版 Gemini** (或 Midjourney)。")
    md_lines.append(f"> 2. 產出 1x4 橫向四並排大圖後下載存檔至 `card_image/images_all/{config['key']}/`。")
    md_lines.append(f"> 3. 執行 `python card_image/scripts/auto_slice_and_classify.py`，或打開專案的 `cut_photo.html` 選擇 **1x4 (4格 橫向並排)** 進行一秒裁切歸檔！")
    md_lines.append("")
    md_lines.append("---")
    md_lines.append("")
    
    # 120 籤分 30 組，每組 4 籤
    for set_idx in range(30):
        start_i = set_idx * 4
        end_i = start_i + 4
        chunk = cards[start_i:end_i]
        
        set_num = set_idx + 1
        card_start_num = chunk[0]['card_id']
        card_end_num = chunk[-1]['card_id']
        
        md_lines.append(f"## 🎴 Set {set_num:02d} (第 {card_start_num:03d} ~ {card_end_num:03d} 籤)")
        md_lines.append("**涵蓋卡牌**：")
        for c in chunk:
            md_lines.append(f"- **#{c['card_id']:03d}** 【{c['theme_zh']} / {c['theme_en']}】")
            
        md_lines.append("")
        md_lines.append("```text")
        md_lines.append(
            f"A widescreen (16:9 landscape aspect ratio) art sheet displaying exactly 4 vertical rectangular oracle cards "
            f"(each card with a 3:4 tall rectangular ratio) arranged horizontally side by side in a single row. "
            f"Ethereal magical realism art style, {config['culture_desc']}, cinematic lighting, 8k resolution."
        )
        md_lines.append(
            "[CRITICAL SAFE-MARGIN & ANTI-CROPPING RULES]: Pure solid white (#FFFFFF) background with generous wide white margins "
            "around the canvas edges and between all cards. Strictly NO outer rounded capsule frames, NO elements touching canvas borders. "
            "All 4 cards must be slightly scaled down so 100% of their golden frames and corners are fully visible with safe breathing space."
        )
        
        positions = [
            ("Card 1, Far Left", chunk[0]),
            ("Card 2, Middle Left", chunk[1]),
            ("Card 3, Middle Right", chunk[2]),
            ("Card 4, Far Right", chunk[3])
        ]
        
        for pos_name, card_data in positions:
            core_desc = extract_core_scene(card_data['image_prompt'])
            md_lines.append(f"- [{pos_name}: '{card_data['theme_en']}']: {core_desc}")
            
        md_lines.append(
            f"All 4 cards are tall vertical rectangular cards with {config['border_style']}. "
            f"At the bottom center of each card, an elegant golden plaque embossed with the English title in {config['font_style']}. "
            "Strictly no Chinese text, clean uncut sheet format, ultra-detailed 8k."
        )
        md_lines.append("```")
        md_lines.append("")
        md_lines.append("---")
        md_lines.append("")
        
    out_path = os.path.join(OUT_DIR, config['out_file'])
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write("\n".join(md_lines))
        
    print(f"✅ 已生成: {config['out_file']} -> 共 30 組 1x4 橫排 Prompt (120 籤)")

def main():
    print("=" * 65)
    print("🚀 開始批次生成全套 17 個文明的【網頁版 Gemini 1x4 四並排 Prompt 清單】...")
    print(f"📂 輸出目標資料夾: {OUT_DIR}")
    print("=" * 65)
    
    for json_file, config in CULTURE_CONFIGS.items():
        generate_markdown_for_culture(json_file, config)
        
    # 如果原本在 oracle_cards_prompt 底下有舊的 prompts_grid_01_africa.md，移除它以保持目錄整潔
    old_africa_md = os.path.join(JSON_DIR, "prompts_grid_01_africa.md")
    if os.path.exists(old_africa_md):
        try:
            os.remove(old_africa_md)
            print(f"\n🧹 已清理舊路徑檔案: {old_africa_md}")
        except Exception:
            pass
            
    print("\n" + "=" * 65)
    print("🎉 恭喜！全部 17 大文化體系（共 510 組 1x4 橫排 Prompt、涵蓋 2,040 籤）已全數生成至 web_gemini_prompt 目錄！")
    print("=" * 65)

if __name__ == '__main__':
    main()
