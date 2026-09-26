import json
import time
import os
import sys
from datetime import datetime
import google.generativeai as genai

# ==============================================================================
# 🎛️ 控制中心 (Control Panel) - 所有的執行策略都在這裡設定
# ==============================================================================

# 1. API 金鑰與模型選擇
API_KEY = "AQ.Ab8RN6LCVGB5sYXfOJs2pnLM_31WFdblA8cnRxhhV6WPywOCew"
# API_KEY = "AQ.Ab8RN6J9VSJRyZxW7132D24z7VZid3X0fXWfur_Q6v5Xn5x06A"
genai.configure(api_key=API_KEY)

# 備選可用模型清單 (只要將引號內名稱替換即可)：
# 【Lite 輕量高配額系列 - 最推薦批次大量跑籤詩】：
# - 'gemini-3.1-flash-lite'      (目前使用中，全新配額)
# - 'gemini-flash-lite-latest'    (之前成功運行的版本)
# - 'gemini-3.5-flash-lite'      (成功跑過 500 首的版本，重置後可再用)
# - 'gemini-3.1-flash-lite-preview'
#
# 【標準 Flash 系列 - 速度快、理解力好】：
# - 'gemini-flash-latest'
# - 'gemini-3.5-flash'
#
# 【開源高品質 Gemma 系列 - 哲學文學理解力強】：
# - 'gemma-4-31b-it'
# - 'gemma-4-26b-a4b-it'
MODEL_NAME = 'gemini-3.1-flash-lite-preview'
model = genai.GenerativeModel(MODEL_NAME)

# 2. 自動存檔與斷點接續設定
AUTO_RESUME = True       # 【自動存檔開關】：預設 True，自動讀取 batch_progress.json 斷點記憶接續跑！

# 3. 重試與頻率控制
MAX_RETRIES = 5          # 遇到個別錯誤（如格式問題）自動重試次數
RETRY_DELAY = 10         # 重試冷卻時間 (秒)
REQUEST_DELAY = 15       # 正常每首間隔時間 (秒，避免 Rate Limit)

# ==============================================================================
# 🎯 4. 目標指定（白名單）：
# ==============================================================================
# 【優先權】：最高！只要這裡有寫，系統視為「強制手動指令」，就算存檔點記錄完成也會重跑。
# 【預設行為】：留空 {} 代表依據存檔點或黑名單自動處理所有檔案。
#
# 【各類情境範例 (取消註解即可套用)】：
# ------------------------------------------------------------------------------
# 情況 A：只想跑「單一檔案的整份內容」
# TARGET_TASKS = {
#     "oracle_arabic_120.json": "",                      # 填 None、"" 或 "全部" 即可
# }
#
# 情況 B：只想跑「單一檔案的特定單首」（例如只修復第 5 首）
# TARGET_TASKS = {
#     "oracle_arabic_120.json": "5",
# }
#
# 情況 C：只想跑「單一檔案的連續區間」（例如只跑第 20 到 35 首）
# TARGET_TASKS = {
#     "oracle_arabic_120.json": "20-35",
# }
#
# 情況 D：【多檔案混合】不同檔案各自跑不同首數/區間
# TARGET_TASKS = {
#     "oracle_arabic_120.json": "5, 12, 20-30",          # 阿拉伯：跑 5, 12 和 20~30
#     "oracle_celtic_120.json": "1-10, 88",              # 塞爾特：跑 1~10 和 88
#     "oracle_greek_120.json": "",                       # 希臘：整份 120 首全跑
# }
TARGET_TASKS = {
    # 預設留空 {} 代表處理全部檔案
}

# ==============================================================================
# 🚫 5. 忽略清單（黑名單）：
# ==============================================================================
# 【優先權】：黑名單優先排除（Deny-First）。
#
# 【各類情境範例】：
# ------------------------------------------------------------------------------
# 情況 A：整份檔案完全跳過（填 None、空字串 "" 或 "全部" 都可以）
# IGNORE_TASKS = {
#     "manifest.json": "",
#     "oracle_africa_120.json": "",
# }
#
# 情況 B：中途斷掉接續（例如某個檔案昨天跑到第 80 首斷掉，跳過前 80 首，只跑 81-120）
# IGNORE_TASKS = {
#     "oracle_indigenous_taiwan_120.json": "1-80",
# }
#
# 情況 C：保護手動精修成果（這份檔案我想跑，但保護第 4 首與第 10~15 首不被覆蓋）
# IGNORE_TASKS = {
#     "oracle_greek_120.json": "4, 10-15",
# }
IGNORE_TASKS = {
    "manifest.json": "",                      # 跳過設定檔
    "oracle_africa_120.json": "",            # 已完成，跳過
    "oracle_egyptian_120.json": "",          # 已完成，跳過
    "oracle_inca_quechua_120.json": "",      # 已完成，跳過
    "oracle_indigenous_taiwan_120.json": "",  # 已完成，跳過
    "oracle_arabic_120.json": "1-67",  # 已完成前 67 首，跳過       
}

# 6. 🛠️ 一鍵重跑失敗項目模式：
# 若設為 True，將自動讀取 rewrite_error.log，只補跑過去失敗的項目！
RETRY_FAILED_ONLY = False

# 路徑設定
FORTUNES_DIR = r"c:\Users\WIN11\Desktop\靜宜全端網頁\PU_AI_WEB_project\fortunes"
ERROR_LOG_PATH = os.path.join(FORTUNES_DIR, "rewrite_error.log")
PROGRESS_JSON_PATH = os.path.join(FORTUNES_DIR, "batch_progress.json")
SUMMARY_TXT_PATH = os.path.join(FORTUNES_DIR, "rewrite_summary.txt")

# ==============================================================================
# 🧠 靈性神諭 Prompt (包含你的第 5 條深度哲學轉化要求)
# ==============================================================================
SYSTEM_PROMPT = """
你是一位充滿智慧的靈性神諭解讀專家。
請將傳入的 JSON 籤詩分析內容(granular_analysis)進行「高度客製化」的靈性改寫。
要求：
1. 【拒絕罐頭與重複】：絕對不可使用「依《...》之象」這種引言。請發揮創意，確保每一首籤詩的形容詞和用字遣詞都不一樣，避免每首都重複出現「光、靈魂、暗影」這種太泛用的靈性詞彙。
2. 【專屬文化意象】：務必緊扣該神諭專屬的「標題」與「核心心法」。如果是沙漠，就用沙丘、綠洲、海市蜃樓；如果是航海，就用航線、暗礁、季風；如果是神殿，就用祭典、鐘聲、香料。讓每一首籤詩的隱喻都獨一無二、畫面感十足！
3. 【靈性視角】：不要給出世俗絕對的預測（如：你會加薪、一定考上），而是給予「心態、能量流動、靈性啟發」的指引。
4. 【格式限制】：必須嚴格保持原本 JSON 結構（Career, Love, Study, Wealth, Health, Family, Decision 共 7 大項與其子項目）並回傳合法的 JSON 格式。
5.【翻譯要求】：你是一位靈性,專業心靈和多國文學哲學家,你需要透過文字和文學內容去感受宇宙上天或文字要傳遞給你甚麼,幫助求問者各方面對應的解答,切勿用狹隘的字彙例如裡面說沙漠就說沙丘之類,有可能再問事業沙丘隱喻荒蕪工作上匱乏無資源,在求學可能考試失利之類,不是說看到甚麼就要職直接翻出來或是直接把他類比為相似的樣貌。請依照問題去對文字做合理的分析和對應。
"""

# ==============================================================================
# 🛠️ 輔助函式：區間解析與字串轉換
# ==============================================================================
def parse_range_str(range_str, total_count, default_all=True):
    """將使用者輸入解析為 1-based 索引集合"""
    if range_str is None or range_str == "" or range_str is True:
        return set(range(1, total_count + 1)) if default_all else set()
        
    range_str = str(range_str).strip()
    if range_str in ["全部", "ALL", "all", "*"]:
        return set(range(1, total_count + 1))
    
    selected = set()
    parts = range_str.split(",")
    for part in parts:
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            try:
                start, end = part.split("-")
                start, end = int(start.strip()), int(end.strip())
                for i in range(start, end + 1):
                    if 1 <= i <= total_count:
                        selected.add(i)
            except ValueError:
                pass
        else:
            try:
                val = int(part)
                if 1 <= val <= total_count:
                    selected.add(val)
            except ValueError:
                pass
    return selected

def indices_to_range_str(indices_set):
    """將索引集合轉換為可讀的區間字串，例如 [1,2,3, 5] -> '1-3, 5'"""
    if not indices_set:
        return ""
    sorted_indices = sorted(list(indices_set))
    ranges = []
    start = sorted_indices[0]
    end = start
    for n in sorted_indices[1:]:
        if n == end + 1:
            end = n
        else:
            ranges.append(f"{start}-{end}" if start != end else f"{start}")
            start = end = n
    ranges.append(f"{start}-{end}" if start != end else f"{start}")
    return ", ".join(ranges)

# ==============================================================================
# 📊 狀態管理器 (Checkpoint & Dashboard Manager)
# ==============================================================================
def init_or_load_progress(all_files):
    """載入或初始化 batch_progress.json 狀態檔"""
    if os.path.exists(PROGRESS_JSON_PATH):
        try:
            with open(PROGRESS_JSON_PATH, 'r', encoding='utf-8') as f:
                state = json.load(f)
                return state
        except Exception:
            pass

    # 若不存在，自動建立初始狀態
    state = {
        "meta": {
            "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "last_status": "READY",
            "total_files": len(all_files),
            "completed_files": 0,
            "total_oracles": 0,
            "completed_oracles": 0,
            "stopped_at": None
        },
        "files": {}
    }
    
    total_oracles_sum = 0
    completed_oracles_sum = 0
    completed_files_count = 0

    for fname in all_files:
        fpath = os.path.join(FORTUNES_DIR, fname)
        try:
            with open(fpath, 'r', encoding='utf-8') as f:
                data = json.load(f)
            total = len(data)
            total_oracles_sum += total
            
            # 只有在 IGNORE_TASKS 中指定的項目才視為已完成/跳過，其他檔案一律從第 1 首完整改寫！
            if fname in IGNORE_TASKS:
                completed_set = parse_range_str(IGNORE_TASKS[fname], total)
            else:
                completed_set = set()
                    
            if len(completed_set) == total and total > 0:
                status = "COMPLETED"
                completed_files_count += 1
            elif len(completed_set) > 0:
                status = "PARTIAL"
            else:
                status = "PENDING"

            completed_oracles_sum += len(completed_set)
            pending_set = set(range(1, total + 1)) - completed_set

            state["files"][fname] = {
                "status": status,
                "total": total,
                "completed_count": len(completed_set),
                "completed_range": indices_to_range_str(completed_set),
                "pending_range": indices_to_range_str(pending_set),
                "failed_indices": []
            }
        except Exception:
            pass

    state["meta"]["total_oracles"] = total_oracles_sum
    state["meta"]["completed_oracles"] = completed_oracles_sum
    state["meta"]["completed_files"] = completed_files_count
    save_progress_state(state)
    return state

def save_progress_state(state):
    """即時儲存 batch_progress.json 並同步生成 rewrite_summary.txt 儀表板"""
    state["meta"]["last_updated"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    comp_files = sum(1 for f in state["files"].values() if f.get("status") == "COMPLETED")
    comp_oracles = sum(f.get("completed_count", 0) for f in state["files"].values())
    state["meta"]["completed_files"] = comp_files
    state["meta"]["completed_oracles"] = comp_oracles

    try:
        with open(PROGRESS_JSON_PATH, 'w', encoding='utf-8') as f:
            json.dump(state, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"⚠️ 寫入 batch_progress.json 失敗: {e}")

    generate_summary_dashboard(state)

def generate_summary_dashboard(state):
    """生成人類易讀的文字進度儀表板"""
    meta = state["meta"]
    pct = (meta['completed_oracles'] / meta['total_oracles'] * 100) if meta['total_oracles'] > 0 else 0
    
    lines = [
        "=" * 80,
        f"📊 籤詩批次改寫進度儀表板 (最後更新: {meta['last_updated']})",
        f"當前狀態: {meta['last_status']}",
        f"總體進度: {meta['completed_oracles']} / {meta['total_oracles']} 首 ({pct:.1f}%) | 完成檔案: {meta['completed_files']} / {meta['total_files']} 份",
        "=" * 80,
        ""
    ]

    completed_list = []
    partial_list = []
    pending_list = []

    for fname, finfo in state["files"].items():
        st = finfo.get("status", "PENDING")
        if st == "COMPLETED":
            completed_list.append(f"  - {fname:<35} ({finfo['completed_count']}/{finfo['total']}) [100%]")
        elif st == "PARTIAL":
            partial_list.append(
                f"  - {fname:<35}\n"
                f"    * 已完成: {finfo['completed_range']} (共 {finfo['completed_count']} 首)\n"
                f"    * 待改寫: {finfo['pending_range']}\n"
                f"    * 失敗項: {finfo['failed_indices'] if finfo['failed_indices'] else '無'}"
            )
        else:
            pending_list.append(f"  - {fname:<35} (待處理: {finfo['total']} 首)")

    if completed_list:
        lines.append("✅ 【已全數改寫完成】:")
        lines.extend(completed_list)
        lines.append("")

    if partial_list:
        lines.append("⚠️ 【改寫中斷，需接續處理】:")
        lines.extend(partial_list)
        lines.append("")

    if pending_list:
        lines.append("⏳ 【排隊中，尚未開始】:")
        lines.extend(pending_list)
        lines.append("")

    lines.append("=" * 80)
    lines.append("💡 系統建議的接續黑名單 (可直接複製至 batch_rewrite_all.py 的 IGNORE_TASKS):")
    lines.append("IGNORE_TASKS = {")
    lines.append('    "manifest.json": "",')
    for fname, finfo in state["files"].items():
        if finfo.get("status") == "COMPLETED":
            lines.append(f'    "{fname}": "",')
        elif finfo.get("status") == "PARTIAL":
            lines.append(f'    "{fname}": "{finfo["completed_range"]}",')
    lines.append("}")
    lines.append("=" * 80)

    try:
        with open(SUMMARY_TXT_PATH, 'w', encoding='utf-8') as f:
            f.write("\n".join(lines) + "\n")
    except Exception:
        pass

def log_error(filename, index, title, error_msg):
    """寫入獨立錯誤日誌"""
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_entry = {
        "timestamp": now,
        "file": filename,
        "index": index,
        "title": title,
        "error": str(error_msg)
    }
    try:
        with open(ERROR_LOG_PATH, 'a', encoding='utf-8') as f:
            f.write(json.dumps(log_entry, ensure_ascii=False) + "\n")
    except Exception:
        pass

# ==============================================================================
# 🧠 呼叫 AI 改寫函式 (含額度熔斷與單項重試)
# ==============================================================================
class QuotaExceededException(Exception):
    """配額耗盡專用例外"""
    pass

def rewrite_oracle(oracle_data, filename, oracle_index):
    title = oracle_data.get("title", f"第 {oracle_index} 首")
    core_philosophy = oracle_data.get("core_philosophy", "")
    old_analysis = oracle_data.get("granular_analysis", {})
    
    prompt = f"""
    {SYSTEM_PROMPT}
    
    【神諭標題】: {title}
    【核心心法】: {core_philosophy}
    【原始分析內容 (請依此結構與含義進行專屬意象的靈性改寫)】:
    {json.dumps(old_analysis, ensure_ascii=False, indent=2)}
    
    請直接輸出改寫後的 granular_analysis JSON，不要包含任何 markdown 標籤(如 ```json)或其他說明文字。
    """
    
    last_error = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = model.generate_content(prompt)
            result_text = response.text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
            return json.loads(result_text)
        except Exception as e:
            err_str = str(e)
            if "429" in err_str or "Quota" in err_str or "ResourceExhausted" in err_str:
                raise QuotaExceededException(err_str)
                
            last_error = e
            print(f"⚠️ [{title}] 格式或網路錯誤 (第 {attempt}/{MAX_RETRIES} 次重試): {e}")
            if attempt < MAX_RETRIES:
                time.sleep(RETRY_DELAY)
    
    print(f"❌ [{title}] 重試 {MAX_RETRIES} 次仍失敗，已記錄至 rewrite_error.log！")
    log_error(filename, oracle_index, title, last_error)
    return None

# ==============================================================================
# 🚀 主執行流程
# ==============================================================================
def main():
    if not API_KEY or API_KEY.startswith("請將此處替換"):
        print("錯誤：請先在程式碼上方填入你的 API Key！")
        return

    all_files = [f for f in sorted(os.listdir(FORTUNES_DIR)) if f.startswith("oracle_") and f.endswith(".json")]
    progress_state = init_or_load_progress(all_files)

    print("=" * 70)
    print(f"🌟 靈性神諭批次改寫引擎啟動 | 使用模型: {MODEL_NAME}")
    print(f"⚙️ 重試次數: {MAX_RETRIES} 次 | 重試冷卻: {RETRY_DELAY} 秒 | 請求間隔: {REQUEST_DELAY} 秒")
    print(f"💾 自動存檔模式 (AUTO_RESUME): {'啟用' if AUTO_RESUME else '關閉'}")
    print(f"📈 目前累計進度: {progress_state['meta']['completed_oracles']} / {progress_state['meta']['total_oracles']} 首")
    print("=" * 70)

    try:
        for filename in all_files:
            file_path = os.path.join(FORTUNES_DIR, filename)
            
            with open(file_path, 'r', encoding='utf-8') as f:
                oracles = json.load(f)
            total_count = len(oracles)

            # ------------------------------------------------------------------
            # 優先級 1：手動白名單覆寫 (TARGET_TASKS)
            # ------------------------------------------------------------------
            if TARGET_TASKS:
                if filename not in TARGET_TASKS:
                    continue
                target_indices = parse_range_str(TARGET_TASKS[filename], total_count)
            else:
                target_indices = set(range(1, total_count + 1))

            # ------------------------------------------------------------------
            # 優先級 2：手動黑名單排除 (IGNORE_TASKS)
            # ------------------------------------------------------------------
            ignore_indices = set()
            if filename in IGNORE_TASKS:
                ignore_indices = parse_range_str(IGNORE_TASKS[filename], total_count)

            # ------------------------------------------------------------------
            # 優先級 3：自動狀態檔接續 (AUTO_RESUME)
            # ------------------------------------------------------------------
            if AUTO_RESUME and not TARGET_TASKS:
                file_state = progress_state["files"].get(filename, {})
                if file_state.get("status") == "COMPLETED":
                    continue
                if file_state.get("completed_range"):
                    already_done = parse_range_str(file_state["completed_range"], total_count, default_all=False)
                    ignore_indices = ignore_indices | already_done

            # 衝突處理：黑名單優先
            conflict = target_indices & ignore_indices
            if conflict and TARGET_TASKS:
                print(f"⚠️ [{filename}] 衝突提示：第 {sorted(list(conflict))} 首同時在目標與忽略清單中！👉 依黑名單優先跳過。")

            final_run_indices = sorted(list(target_indices - ignore_indices))
            if not final_run_indices:
                continue

            print(f"\n📂 處理檔案: {filename} (總數: {total_count} 首 | 本次預計改寫: {len(final_run_indices)} 首)")
            print(f"📋 執行項目: {final_run_indices if len(final_run_indices) <= 12 else str(final_run_indices[:12]) + ' ... 等'}")

            file_state = progress_state["files"].setdefault(filename, {
                "status": "PARTIAL",
                "total": total_count,
                "completed_count": 0,
                "completed_range": "",
                "pending_range": "",
                "failed_indices": []
            })

            completed_set = parse_range_str(file_state.get("completed_range", ""), total_count, default_all=False)

            for idx in final_run_indices:
                i = idx - 1
                oracle = oracles[i]
                title = oracle.get("title", f"第 {idx} 首")
                print(f"[{idx}/{total_count}] 正在改寫: {title} ...")

                try:
                    new_analysis = rewrite_oracle(oracle, filename, idx)
                except QuotaExceededException:
                    # 額度熔斷中斷機制
                    progress_state["meta"]["last_status"] = "QUOTA_EXCEEDED"
                    progress_state["meta"]["stopped_at"] = {
                        "file": filename,
                        "index": idx,
                        "title": title
                    }
                    save_progress_state(progress_state)
                    
                    print("\n" + "=" * 70)
                    print("🛑 【每日免費配額已耗盡 (429 Quota Exceeded)】")
                    print(f"📍 停在檔案：{filename} | 第 {idx} 首: {title}")
                    print(f"💾 進度已安全存檔！今日累計完成: {progress_state['meta']['completed_oracles']} 首")
                    print("💡 下一步建議：")
                    print("   1. 打開 batch_rewrite_all.py 第 26 行，切換至備用模型：")
                    print("      例如換成 MODEL_NAME = 'gemini-flash-lite-latest'")
                    print("   2. 重新執行 python batch_rewrite_all.py，將自動無縫從這首繼續！")
                    print("=" * 70)
                    sys.exit(0)

                if new_analysis:
                    oracles[i]["granular_analysis"] = new_analysis
                    with open(file_path, 'w', encoding='utf-8') as f:
                        json.dump(oracles, f, ensure_ascii=False, indent=2)
                    print(f"✅ [{idx}/{total_count}] {title} 改寫成功並存檔！")
                    
                    completed_set.add(idx)
                    file_state["completed_count"] = len(completed_set)
                    file_state["completed_range"] = indices_to_range_str(completed_set)
                    file_state["pending_range"] = indices_to_range_str(set(range(1, total_count + 1)) - completed_set)
                    if len(completed_set) == total_count:
                        file_state["status"] = "COMPLETED"
                    else:
                        file_state["status"] = "PARTIAL"
                    save_progress_state(progress_state)
                else:
                    if idx not in file_state["failed_indices"]:
                        file_state["failed_indices"].append(idx)
                    save_progress_state(progress_state)

                time.sleep(REQUEST_DELAY)

            if len(completed_set) == total_count:
                file_state["status"] = "COMPLETED"
                print(f"🎉 檔案 [{filename}] 120 首全部改寫完成！")
            save_progress_state(progress_state)

        progress_state["meta"]["last_status"] = "ALL_TASKS_FINISHED"
        save_progress_state(progress_state)
        print("\n" + "=" * 70)
        print("🏆 恭喜！資料夾下所有符合條件的神諭籤詩全部改寫完成！")
        print(f"📄 可至 fortunes/rewrite_summary.txt 查看完整成果報表。")
        print("=" * 70)

    except KeyboardInterrupt:
        print("\n⚠️ 偵測到使用者手動中斷 (Ctrl+C)，進度已安全儲存！隨時重新執行即可無縫接續。")
        save_progress_state(progress_state)

if __name__ == "__main__":
    main()
