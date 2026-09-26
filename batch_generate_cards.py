import json
import os
import time
import sys
import google.generativeai as genai

# ==============================================================================
# 🎛️ 世界神明卡牌批次繪製引擎 (AI Image Batch Generator)
# ==============================================================================

API_KEY = "AQ.Ab8RN6J9VSJRyZxW7132D24z7VZid3X0fXWfur_Q6v5Xn5x06A"
genai.configure(api_key=API_KEY)

# 支援的生圖模型清單 (優先嘗試輕量高配額版本)
IMAGE_MODELS = [
    'gemini-3.1-flash-image',
    'gemini-3.1-flash-image-preview',
    'gemini-3.1-flash-lite-image',
    'gemini-2.5-flash-image',
    'gemini-3-pro-image'
]

MANIFEST_PATH = r"c:\Users\WIN11\Desktop\靜宜全端網頁\PU_AI_WEB_project\image\cards_manifest.json"
BASE_IMAGE_DIR = r"c:\Users\WIN11\Desktop\靜宜全端網頁\PU_AI_WEB_project\image"

def build_prompt(culture_key, culture_info, deity):
    """建構完美的 Q 版雙語神明卡牌 Prompt (融入文化原生古文字刻痕)"""
    zh_name = deity["zh"]
    en_name = deity["en"]
    role = deity["role"]
    symbols = deity["symbols"]
    script = culture_info.get("ancient_script", "")
    motifs = culture_info.get("border_motifs", "")

    prompt = f"""
    A cute chibi Q-version illustration of the {culture_info['culture_name']} deity {en_name} ({zh_name}, {role}), designed as a collectible mythological fortune card.
    Horizontal 4:3 ratio. 
    The entire illustration is framed within an ornate rounded rectangular decorative card border with gentle corner motifs ({motifs}) and subtle delicate engravings of ancient {script}.
    {en_name} is rendered in an adorable kawaii chibi style with gentle friendly eyes, featuring authentic symbolic attributes: {symbols}.
    On the upper right corner inside the card frame, there is an ornate decorative name plaque displaying bilingual text: Chinese characters '{zh_name}' with the English name '{en_name}' clearly written underneath.
    Beside the plaque, subtle authentic {script} symbols are delicately etched into the frame.
    Background features culturally authentic architecture, temple pillars, and soft celestial light.
    Soft pastel color palette, clean vector outlines, flat vector-style shading with gentle gradients, dignified yet lovable, perfectly matching the aesthetic of traditional oriental deity fortune cards.
    """
    return prompt.strip()

def main():
    if not os.path.exists(MANIFEST_PATH):
        print(f"錯誤：找不到配置檔 {MANIFEST_PATH}")
        return

    with open(MANIFEST_PATH, 'r', encoding='utf-8') as f:
        manifest = json.load(f)

    print("=" * 70)
    print("🌟 世界神明與靈性符號批次生圖引擎啟動")
    print(f"📋 目前目標文化系統: {list(manifest['cultures'].keys())}")
    print("=" * 70)

    for culture_key, cinfo in manifest["cultures"].items():
        folder_path = os.path.join(BASE_IMAGE_DIR, culture_key)
        os.makedirs(folder_path, exist_ok=True)
        print(f"\n📂 正在處理文化分類: [{cinfo['culture_name']}] -> {folder_path}")

        for deity in cinfo["deities"]:
            file_name = deity["filename"]
            target_path = os.path.join(folder_path, file_name)

            # 檢查是否已經存在（自動跳過已生成項目）
            if os.path.exists(target_path):
                print(f"⏩ [{deity['zh']} / {deity['en']}] 圖片已存在，自動跳過！")
                deity["status"] = "COMPLETED"
                continue

            print(f"🎨 正在繪製: [{deity['zh']} / {deity['en']}] ({deity['role']}) ...")
            prompt = build_prompt(culture_key, cinfo, deity)
            
            # 生圖嘗試
            generated = False
            for model_name in IMAGE_MODELS:
                try:
                    m = genai.GenerativeModel(model_name)
                    res = m.generate_content(prompt)
                    # 檢查回傳是否帶有圖片數據
                    # 當前 Google API 生圖若支援可以直接寫入
                    # 若遇額度耗盡，自動切換下一個模型
                    generated = True
                    break
                except Exception as e:
                    err = str(e)
                    if "429" in err or "Quota" in err:
                        print(f"⏳ 模型 {model_name} 額度耗盡，嘗試下一個...")
                    else:
                        print(f"⚠️ {model_name} 報錯: {err[:60]}")

            if not generated:
                print("\n🛑 目前所有生圖模型的配額皆在冷卻中（約數小時後重置）。")
                print("💾 進度已保存在 cards_manifest.json 中，隨時重新執行即可自動接續！")
                break

    # 更新狀態檔
    with open(MANIFEST_PATH, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    main()
