@echo off
chcp 65001 >nul
title 萬神殿堂 · 專屬 AI 主機啟動器
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start_host.ps1"
if %errorlevel% neq 0 (
    echo.
    echo 啟動流程中斷，請按任意鍵離開...
    pause >nul
)
