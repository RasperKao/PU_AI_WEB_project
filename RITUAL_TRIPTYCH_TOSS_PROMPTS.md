# 萬神殿堂 · 17 文明占卜道具「三相神意結果圖」生成提示詞庫與工作流手冊
# (Sacred Divination Triptych Prompts & Workflow Manual for Gemini / Midjourney)

> 本手冊專為第四幕「神聖法壇」之「三度叩問神意（聖筊 / 笑筊 / 陰筊 / 各國對應法器結果）」切換圖片所設計。

---

## 一、 核心評估：一張圖生 3 格 (1×3 拼板) VS 一張一張生 (51~54張)

### 結論：強烈推薦【一張圖生 3 格 (1×3 橫向三聯畫)，再用 `cut_photo.html` 一鍵自動裁切】！

| 評估面向 | 方案一：1×3 橫向三聯畫 (推薦 ⭐⭐⭐⭐⭐) | 方案二：單張獨立生成 51~54 次 (不推薦 ⭐⭐) |
| :--- | :--- | :--- |
| **生成總次數** | **僅需生成 17 次**（華夏 pilot 僅需 1 次） | **需手動重複 51~54 次** |
| **耗費時間** | 約 15 ~ 20 分鐘即可全數取得 | 需 2 ~ 3 小時，重複點擊與下載極度耗費心力 |
| **光影與視角一致性**<br>*(切換流暢度關鍵)* | **100% 完美一致**。<br>同一個種子、同一盞神聖天光、同一張法案桌面，左中右三格切出來後在網頁切換時**完全無位移、無跳色、無突兀感**。 | **容易風格漂移**。<br>不同次生成的筊杯大小、視角斜度、木紋深淺與背景色溫都會浮動，切換時畫面容易「抖動閃爍」。 |
| **切圖工具配套** | 專案中的 [`cut_photo.html`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/cut_photo.html) 已為你新增 **`📐 1 排 × 3 欄 (3格 橫向三聯畫・法器三相結果推薦)`**，上傳後 1 秒自動切成 3 張標準高清圖！ | 無需切圖，但需手動為 51 張圖逐一下載與改名。 |

---

## 二、 `cut_photo.html` 1×3 極速切圖操作 SOP

1. 在本機瀏覽器開啟：[`cut_photo.html`](http://localhost:8000/cut_photo.html)
2. 頂部網格模式選擇：**`📐 1 排 × 3 欄 (3格 橫向三聯畫・法器三相結果推薦)`**。
3. 命名模式選擇：**`✏️ 自訂自填前綴`**（例如填入 `chinese_poe` 或 `japanese_omikuji`）。
4. 點擊 **`📂 上傳圖片`** 載入生成出的 1×3 三聯大圖。
5. 點擊 **`📥 一鍵下載全數 PNG`** 或 **`📦 打包 ZIP`**：
   * 輸出的 3 張檔案依序即為：
     * **第 1 張 (左)**：`_01.png` ➔ **聖筊 / 允准 (Affirmation)**
     * **第 2 張 (中)**：`_02.png` ➔ **笑筊 / 沉思 (Hesitation)**
     * **第 3 張 (右)**：`_03.png` ➔ **陰筊 / 示警 (Rejection)**

---

## 三、 Pilot 示範：東方華夏文明 (Chinese Taoist & Folk)

### 1. 【推薦】1×3 橫向三聯畫 Prompt (一次搞定 聖筊 / 笑筊 / 陰筊)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`chinese`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/chinese/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/chinese/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（聖筊 · 允准）
  * 中格：`02_hesitate.png`（笑筊 · 沉思）
  * 右格：`03_deny.png`（陰筊 · 示警）
* **圖像比例**：`16:9` 或 `3:1`
* **畫面構成**：
  * **左側第 1 格**：【聖筊】一平朝上一凸朝上（一陽一陰，神明應允）。
  * **中間第 2 格**：【笑筊】雙平平面朝上（兩陽面朝上，神明微笑、主意未定）。
  * **右側第 3 格**：【陰筊/怒筊】雙圓凸面朝上（兩陰面朝上，背朝天，神明怒止示警）。
* **Gemini / Midjourney 英文 Prompt (已實測完美驗證！)**：
```text
A cinematic horizontal triptych composition with 3 equal side-by-side vertical panels, epic fine art romanticism oil painting style of a pair of authentic Taiwanese hand-sized wooden crescent divination moon blocks (Poé 筊杯) resting naturally flat on a red silk altar table:

Left Panel (Panel 1 - Sheng Poé 聖筊): Authentic hand-sized (10cm) crescent blocks lying flat due to gravity. Exactly one block lies flat on its curved back with its smooth flat face pointing up, and the other block lies flat face-down with its rounded lacquered back facing up, in perfect auspicious harmony with golden god-rays and incense smoke.
Center Panel (Panel 2 - Xiao Poé 笑筊): Both hand-sized crescent blocks lie flat on their rounded backs, with both flat inner faces turned upwards towards the ceiling, reflecting soft amber candlelight and drifting sacred mist.
Right Panel (Panel 3 - Yin Poé 陰筊): Both hand-sized crescent blocks lie face-down flat on the table, with both rounded convex backs facing upwards to heaven, deep solemn crimson shadows.

Realistic normal hand-held size (palm-sized), naturally resting flat on the table, NOT giant sculptures, NOT standing vertically upright like horns, NOT oversized boats, delicate traditional craftsmanship, rich impasto oil painting, clean 3-panel split, no text, no watermark.
```

---

### 2. 【備用】單張獨立生成 Prompts (若想單張精雕細琢時使用)

#### (1) 聖筊 (Sheng Poé - 一平一凸·神聖應允)
* 📁 建議檔名：`ritual_artifacts/chinese_sheng.png`
```text
Detailed classical romanticism oil painting style, close-up hero shot of a sacred pair of Chinese polished cinnabar-red crescent wooden divination blocks (Poé 聖筊) lying on a golden celestial temple altar. The blocks rest in the auspicious Sheng Poé position: exactly one flat face turned upwards and one rounded convex face turned upwards. Bathed in a radiant pillar of blinding golden celestial god-rays, surrounded by curling ribbons of fragrant sandalwood incense smoke and floating golden light particles. Rich impasto oil brushstrokes, vibrant vermilion red and warm golden glow, museum masterpiece. No photo, no 3D render, no text, no watermark.
```

#### (2) 笑筊 (Xiao Poé - 雙平朝上·神明沉思)
* 📁 建議檔名：`ritual_artifacts/chinese_xiao.png`
```text
Detailed classical romanticism oil painting style, close-up hero shot of a sacred pair of Chinese polished cinnabar-red crescent wooden divination blocks (Poé 筊杯) lying on a temple altar in the Xiao Poé position: both flat inner faces are turned upwards towards the heavens. Soft, warm golden ambient candlelight illuminates the smooth lacquered wood, with delicate drifting temple mist and gentle golden sparks, representing the divine smiling in deep contemplation. Rich painterly oil brushstrokes, museum masterpiece. No photo, no 3D render, no text, no watermark.
```

#### (3) 陰筊 / 怒筊 (Yin Poé - 雙凸朝上·神明示警)
* 📁 建議檔名：`ritual_artifacts/chinese_yin.png`
```text
Detailed classical romanticism oil painting style, close-up hero shot of a sacred pair of Chinese polished cinnabar-red crescent wooden divination blocks (Poé 筊杯) lying on a temple altar in the Yin Poé position: both rounded convex outer hump surfaces are turned upwards with the curved backs facing heaven. Dramatic chiaroscuro lighting, deep solemn crimson tones, subtle embers drifting in curling dark incense smoke, representing divine hesitation and solemn warning. Rich painterly impasto oil brushstrokes, museum masterpiece. No photo, no 3D render, no text, no watermark.
```

---

## 四、 全球 17 文明「三相神意 (1×3 橫向三聯畫)」專屬 Prompt 矩陣庫

以下 17 個文明均採用 **1×3 橫向三聯畫** 規格設計，一次生成即可切出對應文明的三種占卜結果狀態：

---

### 01. 🇹🇼 台灣原住民 (Indigenous Taiwan)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`indigenous_taiwan`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/indigenous_taiwan/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/indigenous_taiwan/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：排灣五彩琉璃珠 ＋ 占卜神盤
* **三相狀態**：
  * **左 (允准)**：祖靈之珠落在日輪金光中央吉位，青藍祖靈之火騰躍。
  * **中 (沉思)**：琉璃珠懸於盤緣邊界未定，神鳥羽毛於薄霧中飄動。
  * **右 (示警)**：琉璃珠散落盤外暗影處，神煙散去表示暫止。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art romanticism oil painting style of sacred Taiwanese Paiwan glass beads (琉璃珠) on an ancestral carved wooden divination disc:
Left Panel: The sacred glass beads rest directly at the golden center sun-wheel crest, radiant cyan spirit fire dancing around them in glorious divine blessing.
Center Panel: The beads balance ambiguously on the outer border in soft ethereal forest mist, ancestral bird feathers floating gently in contemplation.
Right Panel: The beads scatter outside the carved disc into cool deep shadows, sacred smoke fading, indicating ancestral warning and postponement.
Identical ceremonial setting, glowing golden embers, rich impasto oil brushstrokes, museum quality, clean triptych dividers, no text.
```

---

### 02. ⛩️ 日本神道 (Japanese Shinto)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`japanese`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/japanese/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/japanese/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：手水舍水占御神籤 (Mizu-Uragami)
* **三相狀態**：
  * **左 (大吉·允准)**：水面上浮現「大吉」金色發光漢字，周圍水波蕩漾泛出金光。
  * **中 (中吉·沉思)**：水面上字跡若隱若現呈半透明金墨，神木落葉飄過。
  * **右 (凶·退籤)**：紙籤沉入池底暗處，池面無波，警示需修心重求。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art romanticism oil painting style of sacred Japanese Shinto water divination paper fortune slips (水占御神籤) in a holy stone basin:
Left Panel: The white paper fortune floats serenely on crystalline water, radiating brilliant glowing golden calligraphy characters "大吉" (Great Blessing) across luminous circular ripples with golden sunlight.
Center Panel: The paper slip drifts with faintly glowing semi-translucent characters emerging in misty dawn light, autumn maple leaves floating in quiet contemplation.
Right Panel: The paper fortune sinks silently into deep cool shadows beneath the water, still water without ripple, reflecting quiet solemn restraint.
Harmonious shrine aesthetic, rich painterly brushstrokes, museum fine art, clean triptych dividers, no text, no watermark.
```

---

### 03. 🏛️ 古希臘神祇 (Greek)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`greek`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/greek/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/greek/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：德爾菲三腳青銅聖火鼎 (Delphic Bronze Tripod & Pythia's Sacred Flame)
* **三相狀態**：
  * **左 (允准)**：鼎中神火騰起萬丈金色與蔚藍預言火柱，月桂葉發光。
  * **中 (沉思)**：火光微弱化為螺旋白霧香煙，阿波羅琴音光暈未明。
  * **右 (示警)**：火星漸滅僅留暗紅微炭，警示天命不可強求。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting style of the Delphic bronze tripod brazier of Apollo in ancient Greece:
Left Panel: The sacred brazier erupts with a soaring column of dazzling golden and azure celestial prophetic fire, illuminated by golden god-rays and glowing laurel leaves.
Center Panel: The flame dwindles into swirling ribbons of fragrant white laurel smoke forming mysterious spiral nebulas in soft atmospheric temple twilight.
Right Panel: The fire dims into glowing deep ember coals with heavy dramatic chiaroscuro shadows, signaling divine silence and sacred restraint.
Classical romanticism, rich impasto texture, radiant museum art, clean 3-panel split, no modern text.
```

---

### 04. 🌲 北歐日耳曼 (Norse & German)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`norse_german`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/norse_german/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/norse_german/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：世界之樹白蠟木盧恩符文木塊 (Rune Casting Staves)
* **三相狀態**：
  * **左 (允准)**：金色盧恩神木正面朝天（如 ᚠ Fehu 豐饒 / ᛋ Sowilo 太陽），符文爆發金色雷光。
  * **中 (沉思)**：符文木塊斜立於苔蘚岩石間，極光在背景浮動未決。
  * **右 (示警)**：符文翻轉為逆位（背面朝天無字），暗霧籠罩。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fantasy oil painting style of sacred Norse Ash-wood Rune casting staves on weathered stone:
Left Panel: The carved wooden runes land with triumphant radiant face-up symbols (Fehu and Sowilo) blazing with blinding golden lightning and celestial starlight.
Center Panel: The rune staves rest sideways balancing on ancient green moss under drifting boreal emerald aurora mist in contemplative stillness.
Right Panel: The runes lie face-down revealing only blank weathered wood backs in deep Nordic blizzard shadows, signaling cosmic pause.
Viking mythological majesty, rich painterly oil brushstrokes, museum masterpiece, clean 3-panel divider.
```

---

### 05. 🇪🇬 古埃及文明 (Egyptian)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`egyptian`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/egyptian/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/egyptian/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：托特神青銅聖盤 ＋ 青金石投擲石符
* **三相狀態**：
  * **左 (允准)**：荷魯斯之眼金石正面朝上，太陽神拉的金色日冕破雲照耀。
  * **中 (沉思)**：石符立於天秤平衡盤中微晃，黃金細沙在微風中飄散。
  * **右 (示警)**：阿匹卜黑曜石面朝上，暗蛇陰影掠過聖盤。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic romanticism oil painting style of ancient Egyptian Thoth divination casting stones on an engraved gold ceremonial plate:
Left Panel: Lapis lazuli stones land displaying the radiant golden Eye of Horus blazing with blinding Ra sunbeams and hieroglyphic golden sparks.
Center Panel: The stones balance delicately on the golden rim amidst swirling ethereal golden desert sands in sacred contemplation.
Right Panel: Dark obsidian stones rest face-down in solemn shadow beneath parting storm clouds, representing cosmic restraint and patience.
Monumental pharaonic grandeur, rich impasto oil colors, museum fine art, clean triptych dividers, no text.
```

---

### 06. 🌙 阿拉伯神聖哲思 (Arabic)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`arabic`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/arabic/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/arabic/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：黃銅伊斯蘭星盤 ＋ 預言沙盤 (Raml)
* **三相狀態**：
  * **左 (允准)**：星盤指針直指吉星「天狼星/軒轅十四」，沙盤上顯現完美幾何光輪。
  * **中 (沉思)**：指針在兩宿之間微微懸停，沙粒被微風吹成如流水般的波紋。
  * **右 (示警)**：指針指向凶煞暗宮，沙盤符紋隱退。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of an ornate antique Islamic brass astrolabe and divination sand tray (Raml):
Left Panel: The intricate brass astrolabe aligns with shining golden celestial constellations, casting brilliant golden geometric light onto the sacred sand.
Center Panel: The astrolabe pointer rests between celestial signs in soft desert twilight mist, fine sand rippling gently under silent stars.
Right Panel: The astrolabe settles into deep brass shadows with celestial rings closed, signifying that the mystery remains veiled.
Arabian Nights celestial mystique, rich glowing amber and sapphire oil brushstrokes, museum masterpiece, clean 3-panel layout.
```

---

### 07. 🕉️ 印度吠陀梵文 (Sanskrit / Vedic)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`sanskrit`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/sanskrit/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/sanskrit/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：純銅神聖祈禱盤 ＋ 投擲吉貝白螺 (Cowrie Shells)
* **三相狀態**：
  * **左 (允准)**：所有白螺口部向上（象徵吉祥天女拉克什米之笑），散發純金梵光。
  * **中 (沉思)**：半開半閉，蓮花瓣漂落盤中，酥油燈火苗平靜自律。
  * **右 (示警)**：白螺全數背部朝天閉合，神光沉潛。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of sacred Vedic brass puja thali with divination cowrie shells:
Left Panel: The sacred white cowrie shells all land with smiling openings facing up, glowing in brilliant golden and lotus-pink divine radiance with floating marigold petals.
Center Panel: Half the shells face up and half down beside a flickering brass ghee lamp, peaceful incense smoke swirling in cosmic contemplation.
Right Panel: The shells land closed facing downwards in deep ceremonial copper shadows, signaling introversion and silent waiting.
Transcendent Indian spiritual brilliance, rich painterly impasto, museum quality, clean 3-panel division, no text.
```

---

### 08. 🦅 斯拉夫自然神話 (Russian / Slavic)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`russian`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/russian/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/russian/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：純銀聖水盆 ＋ 融化蜂蠟滴占 (Vorozhba)
* **三相狀態**：
  * **左 (允准)**：蜂蠟在清泉中凝固成完美金環與雙翼，純銀盆反射出極光金光。
  * **中 (沉思)**：蜂蠟散為零星浮水小金珠，白樺樹葉微顫。
  * **右 (示警)**：蠟塊直沉盆底深處無光，嚴肅示警。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of ancient Slavic beeswax water divination (Vorozhba) in an ornate antique silver bowl:
Left Panel: Golden molten beeswax solidifies into a perfect glowing golden crown ring on crystal water, illuminated by blinding dawn sunbeams through birch trees.
Center Panel: The golden wax disperses into tiny luminous droplets floating gently across the water in quiet contemplative twilight.
Right Panel: The wax sinks directly to the shadowy silver bowl floor, cold and still, signaling divine caution and stillness.
Folk romanticism oil painting, rich amber and silver textures, museum masterpiece, clean 3-panel split, no text.
```

---

### 09. 🗡️ 英國阿瓦隆與凱爾特 (English / Celtic)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`english`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/english/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/english/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：德魯伊歐甘樹枝神木棒 (Ogham Staves) ＋ 迷霧湖水盤
* **三相狀態**：
  * **左 (允准)**：橡木符文棒排成吉利十字星芒，散發阿瓦隆金蘋果聖光。
  * **中 (沉思)**：樹枝平行浮在湖面微波上，迷霧籠罩仙島。
  * **右 (示警)**：樹枝散亂交叉沉暗，石楠花瓣落水。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of Celtic Druid Ogham wooden divination staves on ancient mossy stone:
Left Panel: The carved oak staves align in a glowing star constellation, bathed in brilliant golden celestial light from the mists of Avalon.
Center Panel: The staves float peacefully parallel on crystal water surrounded by swirling emerald mist and heather blossoms in deep thought.
Right Panel: The staves cross in dark tangled shadows under stormy twilight clouds, indicating an obstacle on the path.
Arthurian mythological romanticism, rich impasto brushstrokes, museum masterpiece, clean 3-panel split.
```

---

### 10. ⚜️ 法國高盧萬神 (French / Gallic)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`french`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/french/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/french/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：純銀橡樹金槲寄生剪 ＋ 金槲寄生落盤占
* **三相狀態**：
  * **左 (允准)**：黃金槲寄生雙果並聯落於白布正中，金光破雲直貫。
  * **中 (沉思)**：單果停於邊緣，橡樹葉在晨霧中微漾。
  * **右 (示警)**：槲寄生滑落布外入泥土，金光淡隱。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic romanticism oil painting of ancient Gallic golden mistletoe divination:
Left Panel: Sacred golden mistletoe sprigs cut by a golden sickle land perfectly on a pristine white linen cloth, glowing with blinding sunlight and floating golden leaves.
Center Panel: The mistletoe rests quietly on the folded linen edge amidst soft morning forest dew in calm hesitation.
Right Panel: The mistletoe rolls away into deep woodland earth shadows, leaves withering gently, signaling cosmic patience.
French classical impressionist impasto, rich golden ochre and forest green tones, museum quality, clean 3-panel split.
```

---

### 11. 🏛️ 義大利古羅馬 (Italian / Roman)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`italian`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/italian/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/italian/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：奧古爾鳥占神杖 (Lituus) ＋ 銅占籌 (Sortes)
* **三相狀態**：
  * **左 (允准)**：銅占籌正面顯現朱庇特鷹首徽記，晴空神雷金光萬丈。
  * **中 (沉思)**：籌籤卡於神杖螺旋圈中未落，白雲在台座聚散。
  * **右 (示警)**：背面夜梟圖騰朝上，大理石陰影沉重。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic classical oil painting of Roman Augur divination bronze lots (Sortes) and spiral staff (Lituus):
Left Panel: The polished bronze token lands showing Jupiter's triumphant eagle crest glowing in glorious golden sunlight with soaring white eagles in blue skies.
Center Panel: The token balances vertically on marble in soft temple colonnade shadows during atmospheric contemplation.
Right Panel: The token lands showing the solemn owl of night in deep marble shadow, thunderclouds gathering, signaling divine veto (Obnuntiatio).
Imperial classical majesty, rich oil brushstrokes, museum masterpiece, clean 3-panel divider.
```

---

### 12. ☀️ 西班牙伊比利亞 (Spanish / Iberian)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`spanish`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/spanish/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/spanish/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：安達魯西亞金色香爐 ＋ 橄欖葉占卜盤
* **三相狀態**：
  * **左 (允准)**：橄欖葉在金盤炭火上爆出金色神聖火花，白煙形成天使光環。
  * **中 (沉思)**：葉片徐徐捲曲化為藍霧，微風在石拱門間吹拂。
  * **右 (示警)**：葉片焦黑未燃冒出黑煙，日光退去。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of an Iberian bronze censer and olive leaf divination plate:
Left Panel: Sacred olive leaves burst into sparkling golden prophetic flames on the brass plate, releasing radiant white incense and blinding sunlight.
Center Panel: The leaves curl gracefully in gentle white aromatic smoke amidst Moorish stone arch twilight in peaceful meditation.
Right Panel: The leaves turn dark and charred with curling soot in deep shadow, indicating an unpropitious moment.
Warm Spanish terracotta and gold impasto, rich museum oil masterpiece, clean 3-panel split.
```

---

### 13. 🏔️ 印加安地斯 (Inca / Quechua)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`inca_quechua`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/inca_quechua/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/inca_quechua/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：太陽金盤 ＋ 古柯葉風水占 (Kintu)
* **三相狀態**：
  * **左 (允准)**：三片完整古柯葉呈三角形排列正面朝天，太陽神印蒂天光貫下。
  * **中 (沉思)**：葉片被安地斯山風吹得在盤中打轉未定。
  * **右 (示警)**：葉片翻轉背面朝上被狂風吹散，雪山烏雲密布。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of sacred Inca Coca leaf divination (Kintu) on a gold sun disc:
Left Panel: Three perfect vibrant green coca leaves rest in sacred triangular harmony facing upwards, illuminated by blinding golden rays from Inti the Sun God.
Center Panel: The leaves swirl gracefully in atmospheric Andean mountain mist, floating delicately in deep spiritual contemplation.
Right Panel: The leaves scatter upside down into cold granite shadows under dark storm clouds rolling over snowy peaks, signaling cosmic warning.
Highland mystical transcendence, rich impasto oil brushstrokes, museum masterpiece, clean 3-panel split.
```

---

### 14. 🐍 馬雅與阿茲特克 (Mesoamerican)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`mesoamerica`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/mesoamerica/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/mesoamerica/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：羽蛇神黑曜石魔鏡 ＋ 刺桐紅玉豆占 (Tzite)
* **三相狀態**：
  * **左 (允准)**：紅豆排成太陽雙螺旋，黑曜石鏡映出金色太陽羽蛇神光。
  * **中 (沉思)**：紅豆聚在魔鏡邊緣，翡翠神煙盤旋。
  * **右 (示警)**：紅豆散落零碎，黑曜石鏡中僅見深夜星空。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of Mesoamerican obsidian mirror and Tzite red divination seeds:
Left Panel: The scarlet seeds arrange into an auspicious double helix on carved jade, the black obsidian mirror blazing with golden Quetzalcoatl serpent light.
Center Panel: The seeds cluster on the outer rim surrounded by spiraling copal incense smoke in quiet sacred deliberation.
Right Panel: The seeds scatter into jagged shadows on cold temple stone, the mirror dark as midnight, indicating divine resistance.
Ancient pre-Columbian monumental mystery, rich deep mineral and gold impasto, museum masterpiece, clean 3-panel split.
```

---

### 15. 🔥 波斯瑣羅亞斯德 (Persian / Zoroastrian)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`persian`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/persian/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/persian/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：阿胡拉·馬茲達神聖拜火金爐 ＋ 聖草哈歐瑪 (Haoma)
* **三相狀態**：
  * **左 (允准)**：火爐中真理之火騰起純白無瑕與金黃烈焰，香桃木爆出金色星芒。
  * **中 (沉思)**：火苗柔和化為淡藍光焰，神聖香氣繚繞石柱。
  * **右 (示警)**：火光微弱化為灰燼，暗風掠過聖殿。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of Zoroastrian sacred Atar fire brazier and Haoma twigs in ancient Persia:
Left Panel: The golden brazier leaps with pure brilliant white and golden holy flames, illuminating winged Faravahar reliefs with blinding celestial light.
Center Panel: The flame burns in soft azure tranquility amidst spiraling frankincense smoke in temple twilight contemplation.
Right Panel: The flame sinks into dark embers and drifting ash, shadows deepening across Persian stone reliefs, warning of obstacle.
Achaemenid palace grandeur, radiant golden and crimson impasto, museum quality, clean 3-panel split.
```

---

### 16. 🥁 非洲約魯巴 (African Yoruba / Ifá)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`africa`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/africa/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/africa/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：奧倫米拉預言木盤 (Opon Ifá) ＋ 占卜掌櫚鏈 (Opele)
* **三相狀態**：
  * **左 (允准)**：占卜鏈落下呈現雙四吉相全開（全部內凹面朝上），木盤聖粉泛金光。
  * **中 (沉思)**：占卜鏈半翻半覆，棕櫚堅果在木盤中心平靜懸定。
  * **右 (示警)**：占卜鏈扭結全部閉合，聖粉暗淡。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of African Yoruba Ifa divination tray (Opon Ifa) and Opele chain:
Left Panel: The carved wooden tray dusted with sacred Iyerosun powder glows as the Opele chain lands in triumphant open auspicious patterns with brilliant golden light.
Center Panel: The chain rests balanced in soft warm earth tones and drifting herbal incense smoke in quiet sacred deliberation.
Right Panel: The chain lands tangled and closed in deep indigo shadows, signaling cosmic pause and redirection.
Ancestral earth magic, rich mahogany and gold oil brushstrokes, museum masterpiece, clean 3-panel split.
```

---

### 17. 📜 古代美索不達米亞 (Mesopotamian)
* 🏷️ **前綴檔名（`cut_photo.html` 自訂前綴）**：`mesopotamian`
* 📁 **目標存放資料夾**：[`ritual_artifacts/toss_results/mesopotamian/`](file:///c:/Users/WIN11/Desktop/靜宜全端網頁/PU_AI_WEB_project/ritual_artifacts/toss_results/mesopotamian/)
* 📦 **切出 3 張標準檔名**：
  * 左格：`01_affirm.png`（神聖允准 / 吉相）
  * 中格：`02_hesitate.png`（神意沉思 / 猶豫）
  * 右格：`03_deny.png`（嚴肅示警 / 駁回）
* **法器主題**：吉爾伽美什青銅星盤 ＋ 預言陶泥板
* **三相狀態**：
  * **左 (允准)**：陶板上的楔形神印在天頂金光中浮現閃爍金字，星宿正位。
  * **中 (沉思)**：泥板微濕字紋半顯，幼發拉底河的神霧漫過祭壇。
  * **右 (示警)**：陶泥板暗淡無光，神光隱於雲層之後。
```text
A cinematic horizontal triptych composition with 3 equal side-by-side rectangular panels, epic fine art oil painting of ancient Babylonian cuneiform divination tablet on a bronze altar:
Left Panel: The clay tablet carved with sacred cuneiform signs blazes with glowing golden incised characters, illuminated by blinding celestial starlight through temple ziggurats.
Center Panel: The tablet rests in soft river mist and drifting cedar smoke, characters glowing faintly in quiet nocturnal contemplation.
Right Panel: The tablet lies dark in cold basalt shadow, celestial skies veiled in storm clouds, signaling divine restraint.
Sumerian antiquity, rich impasto oil brushstrokes, museum masterpiece, clean 3-panel split, no text.
```

---

## 五、 17 文明前綴檔名與存放目錄全覽速查表

> 💡 **使用小技巧**：在 [`cut_photo.html`](http://localhost:8000/cut_photo.html) 進行 1×3 切圖時，若選擇「自訂自填前綴」，直接填入下表的**【前綴檔名】**即可！或直接打包 ZIP，將解壓出來的資料夾丟進 `ritual_artifacts/toss_results/`。

| 編號 | 文明名稱 | 🏷️ 前綴檔名 (cut_photo 自訂前綴) | 📁 存放資料夾路徑 | 📦 切出 3 張標準檔名 |
| :---: | :--- | :---: | :--- | :--- |
| **01** | 🏮 東方華夏 (Chinese) | `chinese` | `ritual_artifacts/toss_results/chinese/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **02** | 🇹🇼 台灣原住民 (Indigenous) | `indigenous_taiwan` | `ritual_artifacts/toss_results/indigenous_taiwan/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **03** | ⛩️ 日本神道 (Japanese) | `japanese` | `ritual_artifacts/toss_results/japanese/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **04** | 🏛️ 古希臘神祇 (Greek) | `greek` | `ritual_artifacts/toss_results/greek/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **05** | 🌲 北歐日耳曼 (Norse) | `norse_german` | `ritual_artifacts/toss_results/norse_german/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **06** | 🇪🇬 古埃及文明 (Egyptian) | `egyptian` | `ritual_artifacts/toss_results/egyptian/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **07** | 🌙 阿拉伯神聖哲思 (Arabic) | `arabic` | `ritual_artifacts/toss_results/arabic/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **08** | 🕉️ 印度吠陀梵文 (Sanskrit) | `sanskrit` | `ritual_artifacts/toss_results/sanskrit/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **09** | 🦅 斯拉夫自然神話 (Russian) | `russian` | `ritual_artifacts/toss_results/russian/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **10** | 🗡️ 英國阿瓦隆凱爾特 (English) | `english` | `ritual_artifacts/toss_results/english/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **11** | ⚜️ 法國高盧萬神 (French) | `french` | `ritual_artifacts/toss_results/french/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **12** | 🏛️ 義大利古羅馬 (Italian) | `italian` | `ritual_artifacts/toss_results/italian/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **13** | ☀️ 西班牙伊比利亞 (Spanish) | `spanish` | `ritual_artifacts/toss_results/spanish/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **14** | 🏔️ 印加安地斯山靈 (Inca) | `inca_quechua` | `ritual_artifacts/toss_results/inca_quechua/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **15** | 🐍 馬雅阿茲特克 (Mesoamerica) | `mesoamerica` | `ritual_artifacts/toss_results/mesoamerica/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **16** | 🔥 波斯瑣羅亞斯德 (Persian) | `persian` | `ritual_artifacts/toss_results/persian/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |
| **17** | 🥁 非洲約魯巴 (Africa) | `africa` | `ritual_artifacts/toss_results/africa/` | `01_affirm.png`, `02_hesitate.png`, `03_deny.png` |

---

### 六、 系統動態切換機制說明
* 只要將各文明的 `01_affirm.png`、`02_hesitate.png`、`03_deny.png` 放入對應資料夾，系統在進行三度叩問神意時，將會**自動檢測並啟用實體圖片切換**！
* 若某個文明尚未放入切片，系統將會**自動保持案前全景神壇油畫 ＋ 神光靈印粒子特效**，絕不破圖，支援隨時擴充！
