# 大規模 AI 批次生成與斷點續傳系統架構指南
## (Large-Scale AI Batch Generation & Checkpoint Resume Architecture Guide)

> 本指南彙整了在進行大規模 AI 產出（如：上千筆 JSON 資料生成、批次繪圖、批次文案、爬蟲校驗等）時，如何透過 **「狀態機模式（State Machine）」** 與 **「雙軌日誌架構（Dual-Track Logging）」**，讓 AI 為你打造高容錯、隨時可中斷並一鍵接關的工程系統。

---

## 目錄
1. [為什麼需要這套架構？](#1-為什麼需要這套架構)
2. [系統三層設計理念](#2-系統三層設計理念)
3. [工作流程圖解 (Architecture Flow)](#3-工作流程圖解)
4. [萬能系統設計 Prompt 模板（開案時使用）](#4-萬能系統設計-prompt-模板)
5. [分階段實戰 Prompt 範本（各階段推進）](#5-分階段實戰-prompt-範本)
6. [標準輕量推進腳本模板 (Python Tracker)](#6-標準輕量推進腳本模板)
7. [四大黃金法則 (Best Practices)](#7-四大黃金法則)

---

## 1. 為什麼需要這套架構？

當你要生成 100 筆以上、甚至是 2,000 筆產物時，**單次 Prompt 直接叫 AI 跑完** 通常會失敗，原因如下：
- **Context Window 爆滿**：長對話會遺忘前期的格式規範。
- **網路或 API 逾時**：連線稍有波動，若無日誌記錄就會全部重來。
- **無法估計進度**：不知道目前完成到第幾筆、還剩幾筆。
- **人工接關痛苦**：換一個對話視窗後，要花大量時間告訴新 AI「上次停在哪裡」。

---

## 2. 系統三層設計理念

本架構核心在於**「職責分離」**：

| 層級 | 角色與檔案 | 說明 |
| :--- | :--- | :--- |
| **資料層 (Data)** | `source/` & `outputs/` | 原始提示詞、規範 JSON、產出圖片或文字。 |
| **狀態層 (State)** | `logs/progress.json` | **給程式/AI 讀的**。嚴謹記錄進度數字、已完成清單、最後時間戳。 |
| **行動層 (Action)** | `logs/NEXT_STEP.md` | **給人類/下一輪 AI 讀的**。每次自動生成好「下一輪直接執行的 Prompt」。 |
| **推進層 (Engine)** | `scripts/tracker.py` | 負責「防重複檢查」、「寫入產物」、「原子化更新日誌與 MD」。 |

---

## 3. 工作流程圖解

```mermaid
flowchart TD
    A[使用者啟動任務] --> B[AI 讀取 logs/progress.json]
    B --> C{檢查目前進度}
    C -->|發現未完成項| D[AI 生成第 N 筆產物]
    D --> E[呼叫 tracker.py 存檔與記錄]
    E --> F[更新 logs/progress.json 狀態機]
    E --> G[自動刷新 logs/NEXT_STEP.md 行動提示詞]
    G --> H{達到本批次上限或中斷?}
    H -->|未完成且繼續| D
    H -->|中斷/結束| I[隨時安全暫停]
    I --> J[下一輪直接複製 NEXT_STEP.md 內的 Prompt 秒級接關]
    J --> B
```

---

## 4. 萬能系統設計 Prompt 模板

在任何新專案剛開始時，**不要直接叫 AI 開始生成全部內容**，而是把以下這段提示詞送給 AI，要求先搭系統：

````markdown
我目前有一個大型批次生成專案：【專案名稱，例如：全自動 1000 篇商品文案 / 2000 張神諭占卜卡生成】。
因為產出數量龐大，無法在單一對話或單次執行中完成，請先為我設計一套具備「斷點續傳、雙軌狀態日誌與自動防重複」的系統架構：

【請為我設計以下核心元件】：
1. 階層化資料夾規劃：
   - 來源規格與提示詞存放目錄（例如：sources/ 或 prompts/）
   - 正式產出目錄（按類別/階段分類，例如：outputs/）
   - 系統日誌與腳本目錄（logs/ 與 scripts/）

2. 雙軌日誌機制（Dual-track Logging）：
   - `logs/progress.json`：用標準 JSON 格式記錄機器的當前狀態（如：stage, batch_id, last_completed_id, total, timestamp, next_item）。
   - `logs/NEXT_STEP.md`：每次產出一筆時自動刷新此 Markdown 檔。裡面必須直接寫好「給下一輪 AI 執行的完整 Prompt（包含 /goal 指令）」。

3. 輕量推進器腳本（Python）：
   - 撰寫一個輕量的 `scripts/tracker.py`，提供 `get_next_pending()` 與 `log_completed(id, data)` 等介面。
   - 具備【冪等性（Idempotency）】：若檔案已存在則自動跳過，確保中途隨時當機也不會重疊或覆蓋已完成的成果。

【執行要求】：
請先不要大量生成內容，請先幫我建立好這個系統骨架、相關資料夾、日誌檔結構與 Python 腳本，並先以「第 1 筆」作為驗收測試！
````

---

## 5. 分階段實戰 Prompt 範本

系統搭建完成後，後續的推進請依序使用以下提示詞：

### 階段一：驗收第一筆骨架
```text
請依據剛才建置的 tracker.py，試跑第 1 筆資料：
1. 讀取第 1 筆規格並生成產物。
2. 調用 tracker.py 進行驗收與存檔。
3. 檢查 logs/progress.json 與 logs/NEXT_STEP.md 是否都已正確更新，確認無誤後回報我！
```

### 階段二：開啟批次自動推進（使用 `/goal`）
直接開啟 `logs/NEXT_STEP.md`，複製裡面自動產生的 Prompt（或直接發送）：
```text
/goal 請讀取 logs/progress.json，依據目前進度接續執行生成：
1. 自動載入目前未完成的項目（每次 10~20 筆為一批次）。
2. 生成對應產物並透過 tracker.py 即時記錄。
3. 若遇到單一子階段完成，自動切換至下一個分類，直到本批次完成！
```

### 階段三：多階段流水線交接（例如：JSON 完成 ➔ 轉生圖片）
```text
【階段交接指令】：
第一階段（JSON 結構化資料庫）已全數建立完畢！
現在請替我開啟「第二階段：圖片生成流水線」：
1. 建立新的圖片進度日誌 logs/image_progress.json。
2. 撰寫 image_writer.py 圖片進度記錄腳本。
3. 建立 logs/IMAGE_NEXT_STEP.md，為後續生圖建立接關指令卡。
```

---

## 6. 標準輕量推進腳本模板

這是一份通用的 Python 追蹤腳本範本，未來的專案可以直接讓 AI 套用或參考修改：

```python
# scripts/tracker.py
import json
import os
from datetime import datetime

PROGRESS_FILE = 'logs/progress.json'
NEXT_STEP_FILE = 'logs/NEXT_STEP.md'

def load_progress():
    if os.path.exists(PROGRESS_FILE):
        with open(PROGRESS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {
        "last_updated": "",
        "current_batch": "batch_01",
        "last_completed_id": 0,
        "completed_count": 0,
        "total_count": 100,
        "is_finished": False
    }

def log_completed(item_id, item_title, output_filename):
    progress = load_progress()
    progress["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    progress["last_completed_id"] = item_id
    progress["completed_count"] += 1
    
    next_id = item_id + 1
    is_finished = next_id > progress["total_count"]
    progress["is_finished"] = is_finished

    # 1. 寫入 JSON 狀態檔（機器讀取）
    os.makedirs(os.path.dirname(PROGRESS_FILE), exist_ok=True)
    with open(PROGRESS_FILE, 'w', encoding='utf-8') as f:
        json.dump(progress, f, ensure_ascii=False, indent=2)

    # 2. 自動覆寫 NEXT_STEP.md 行動指令卡（人類/AI 讀取）
    md_content = f"""# 任務執行狀態卡 (Task Status Card)

> **最後更新時間**：`{progress['last_updated']}`  
> **目前完成進度**：`{progress['completed_count']} / {progress['total_count']}` ({round(progress['completed_count']/progress['total_count']*100, 1)}%)  
> **最後完成項目**：ID #{item_id} - `{item_title}` (`{output_filename}`)

---

### 📋 下一輪接續 Prompt（可直接複製貼給 AI）：

```text
/goal 請讀取 logs/progress.json 接續執行生成任務：
1. 從第 {next_id} 筆開始處理。
2. 產出成果存檔後，透過 tracker.py 即時記錄。
3. 持續推進直到本批次完成！
```
"""
    with open(NEXT_STEP_FILE, 'w', encoding='utf-8') as f:
        f.write(md_content)
    
    print(f"✅ [ID: {item_id}] {item_title} 記錄成功！已自動更新 NEXT_STEP.md")
```

---

## 7. 四大黃金法則 (Best Practices)

1. **冪等性（Idempotent Execution）**：
   - 永遠在生成前檢查「檔案是否已經存在於目標資料夾？」。
   - 如果已存在且檔案大小大於 0，直接 `skip`，永遠不要重複覆蓋或重複耗損 API 配額。

2. **化整為零（Small Batches）**：
   - 儘管有 2,000 筆，永遠以「10 ~ 30 筆（或一個子分類）」為一個 `/goal` 單位。
   - 每批次耗時 10~25 分鐘最適宜，中途你可以快速抽樣檢查風格與品質。

3. **雙軌記錄不可省略**：
   - 一定要同時有 JSON 與 MD。JSON 負責資料完整性，MD 讓你打開檔案一鍵複製即可接關，省去打字時間。

4. **分離「提示詞檔」與「產出圖檔」**：
   - 不要把 Prompt 混在產物資料夾裡。維持 `prompts/` 與 `outputs/`（或 `images/`）徹底分開，搬移與備份時才不會混亂。
