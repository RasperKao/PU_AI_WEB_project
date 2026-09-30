@echo off
chcp 65001 >nul
echo ===================================================
echo 啟動神諭卡全自動切圖與分類機器人 (使用 .venv 虛擬環境)
echo ===================================================
call "%~dp0.venv\Scripts\python.exe" "%~dp0card_image\scripts\auto_slice_and_classify.py" %*
pause
