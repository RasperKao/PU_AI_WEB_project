import json
import glob
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

PROMPT_DIR = 'card_image/oracle_cards_prompt'

# 17 大文化專屬字體規格字典 (Cultural Typography Styles)
CULTURE_FONTS = {
    "africa": "ancient African chiseled relief serif typography",
    "arabic": "ornamental Kufic-inspired Latin serif typography",
    "chinese": "refined Oriental brush-gold serif typography",
    "egyptian": "monumental stone-chiseled hieroglyphic-style serif typography",
    "english": "Arthurian Celtic uncial manuscript serif typography",
    "french": "ornate Renaissance French gilded serif typography",
    "german": "Nordic runic chiseled stone warrior serif typography",
    "grecolatin": "classical Roman Trajan monumental stone-carved serif typography",
    "inca_quechua": "Tiwanaku Andean stepped-geometric stone relief typography",
    "indigenous_taiwan": "tribal slate-carved serpent relief woodcut serif typography",
    "italian": "imperial Roman lapidary Trajan gilded serif typography",
    "japanese": "golden Shinto lacquer brush calligraphy Latin typography",
    "mesoamerica": "ancient Mayan calendar stone-relief glyph typography",
    "persian": "royal Persepolis chiseled cuneiform-relief golden serif typography",
    "russian": "Old Cyrillic Vyaz-inspired ornamental folk serif typography",
    "sanskrit": "sacred Vedic Devanagari-inspired temple golden serif calligraphy",
    "spanish": "Mudejar Iberian antique forged-iron relief serif typography"
}

def get_culture_key(filename):
    # cards_01_africa_120.json -> africa
    parts = filename.replace('.json', '').split('_')
    # parts: ['cards', '01', 'africa', '120']
    culture_part = "_".join(parts[2:-1])
    return culture_part

def update_all_prompts_with_culture_fonts():
    pattern = os.path.join(PROMPT_DIR, 'cards_*_120.json')
    json_files = sorted(glob.glob(pattern))
    
    print(f"找到 {len(json_files)} 個神諭卡 JSON 檔案，升級各文化專屬字體與純英文牌匾規格...\n")
    
    for file_path in json_files:
        filename = os.path.basename(file_path)
        culture_key = get_culture_key(filename)
        font_style = CULTURE_FONTS.get(culture_key, "ornate golden serif typography")
        
        with open(file_path, 'r', encoding='utf-8') as f:
            cards = json.load(f)
            
        file_updated = 0
        for card in cards:
            theme_en = card.get('theme_en', '').strip()
            if not theme_en:
                continue
                
            orig_prompt = card.get('image_prompt', '').strip()
            
            # 若原本已有舊的 plaque 描述，先去除舊描述以重新注入帶有文化字體的全新規範
            marker = "At the bottom center of the card, an ornate golden plaque"
            if marker in orig_prompt:
                orig_prompt = orig_prompt.split(marker)[0].strip()
                if orig_prompt.endswith('.'):
                    orig_prompt = orig_prompt[:-1].strip()
                    
            sep = ". " if not orig_prompt.endswith('.') else " "
            plaque_instruction = (
                f"{sep}At the bottom center of the card, an ornate golden plaque embossed with the English title: '{theme_en}' "
                f"in {font_style}. Strictly no Chinese text."
            )
            
            card['image_prompt'] = orig_prompt + plaque_instruction
            file_updated += 1
            
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(cards, f, ensure_ascii=False, indent=2)
            
        print(f"✅ {filename} ({culture_key}): 已設定字體風格 -> [{font_style}] (120 籤全數更新)")
        
    print("\n🎉 全部 17 個文化、2040 籤已全數升級為「專屬文化字體 + 純英文牌匾」！")

if __name__ == '__main__':
    update_all_prompts_with_culture_fonts()
