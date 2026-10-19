[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = "⛩️ 萬神殿堂 · 專屬 AI 主機一鍵啟動中心"

Write-Host ""
Write-Host "==========================================================" -ForegroundColor DarkYellow
Write-Host "   ⛩️  萬神殿堂 · 專屬 AI 主機自動化啟動與發布系統         " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor DarkYellow
Write-Host ""

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

# 1. 檢查並定位 Ollama 執行檔
$ollamaPath = "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe"
if (-not (Test-Path $ollamaPath)) {
    $found = Get-Command ollama -ErrorAction SilentlyContinue
    if ($found) { $ollamaPath = $found.Source }
}

if (-not (Test-Path $ollamaPath)) {
    Write-Host "[❌ 錯誤] 找不到 Ollama 執行檔，請確認已正確安裝 Ollama！" -ForegroundColor Red
    Pause
    Exit 1
}

# 2. 檢查 Ollama 背景程序是否已開啟
Write-Host "[1/5] 檢查本地 Ollama 運算服務..." -ForegroundColor Cyan
$ollamaProc = Get-Process -Name "ollama*" -ErrorAction SilentlyContinue
if (-not $ollamaProc) {
    Write-Host "      ➔ 正在為您背景啟動 Ollama 服務..." -ForegroundColor Gray
    Start-Process -FilePath $ollamaPath -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
}

# 確保環境變數 OLLAMA_ORIGINS
$currOrigin = [System.Environment]::GetEnvironmentVariable('OLLAMA_ORIGINS', 'User')
if ($currOrigin -ne '*') {
    [System.Environment]::SetEnvironmentVariable('OLLAMA_ORIGINS', '*', 'User')
    $env:OLLAMA_ORIGINS = '*'
}

# 3. 檢查 AI 模型（若無模型則自動下載 llama3.2）
Write-Host "[2/5] 檢查 AI 靈能模型庫..." -ForegroundColor Cyan
$modelListOutput = & $ollamaPath list 2>&1 | Out-String
$chosenModel = "llama3.2"

if ($modelListOutput -match "llama3\.2") {
    $chosenModel = "llama3.2"
    Write-Host "      ✅ 偵測到現有模型：Llama 3.2 靈能核心已就位！" -ForegroundColor Green
} elseif ($modelListOutput -match "([a-zA-Z0-9_\-\.]+:[a-zA-Z0-9_\-\.]+)") {
    $chosenModel = $matches[1]
    Write-Host "      ✅ 偵測到現有模型：$chosenModel 已就位！" -ForegroundColor Green
} else {
    Write-Host "      ⬇️ 尚未下載模型，正在為您全自動下載 Llama 3.2 (約 2.0GB)..." -ForegroundColor Yellow
    Write-Host "      提示：請稍候幾分鐘，此步驟僅需首次下載！" -ForegroundColor Gray
    & $ollamaPath pull llama3.2
    $chosenModel = "llama3.2"
    Write-Host "      ✅ Llama 3.2 下載並就緒！" -ForegroundColor Green
}

# 4. 檢查 Cloudflare 穿透工具
Write-Host "[3/5] 準備 Cloudflare 穿透工具..." -ForegroundColor Cyan
$cloudflaredPath = Join-Path $projectRoot "cloudflared.exe"
if (-not (Test-Path $cloudflaredPath)) {
    $dlPath = "$HOME\Downloads\cloudflared-windows-amd64.exe"
    if (Test-Path $dlPath) {
        Copy-Item $dlPath $cloudflaredPath
    } else {
        Write-Host "      ⬇️ 正在下載 Cloudflare 穿透工具 (約 50MB)..." -ForegroundColor Yellow
        Invoke-WebRequest -Uri "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" -OutFile $cloudflaredPath
    }
}

# 關閉可能殘留的舊 cloudflared 行程
Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# 5. 啟動 Cloudflare 穿透隧道並擷取網址
Write-Host "[4/5] 正在開啟全球加密安全隧道 (HTTPS)..." -ForegroundColor Cyan

$tunnelLog = Join-Path $projectRoot "tunnel.log"
if (Test-Path $tunnelLog) { Remove-Item $tunnelLog -Force -ErrorAction SilentlyContinue }

# 啟動背景隧道行程
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $cloudflaredPath
$psi.Arguments = "tunnel --url http://localhost:11434"
$psi.RedirectStandardError = $true
$psi.RedirectStandardOutput = $true
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true

$tunnelProcess = [System.Diagnostics.Process]::Start($psi)

$publicUrl = ""
$startTime = Get-Date

# 等待並擷取 trycloudflare.com 網址 (最長等 35 秒)
while ((Get-Date) - $startTime -lt (New-TimeSpan -Seconds 35)) {
    $line = $tunnelProcess.StandardError.ReadLine()
    if ($line) {
        Add-Content -Path $tunnelLog -Value $line
        if ($line -match "(https://[a-zA-Z0-9\-]+\.trycloudflare\.com)") {
            $publicUrl = $matches[1]
            break
        }
    }
    Start-Sleep -Milliseconds 100
}

if (-not $publicUrl) {
    Write-Host "[❌ 錯誤] 無法取得 Cloudflare 穿透網址，請檢視 tunnel.log！" -ForegroundColor Red
    Pause
    Exit 1
}

Write-Host "      🌐 專屬神殿連線端點：" -NoNewline -ForegroundColor Green
Write-Host " $publicUrl" -ForegroundColor Yellow

# 6. 更新 host-config.json 並自動推送到 GitHub
Write-Host "[5/5] 更新神殿端點配置並自動發布至 GitHub..." -ForegroundColor Cyan

$configObj = [PSCustomObject]@{
    endpoint = $publicUrl
    model = $chosenModel
    updatedAt = (Get-Date).ToString("yyyy-MM-ddTHH:mm:sszzz")
}
$configJson = $configObj | ConvertTo-Json -Depth 2
Set-Content -Path (Join-Path $projectRoot "host-config.json") -Value $configJson -Encoding UTF8

# Git Commit & Push
git add host-config.json js/app.js index.html .gitignore
git commit -m "chore(host): auto-register active tunnel endpoint $publicUrl" --allow-empty
Write-Host "      🚀 正在同步推播至 GitHub 遠端倉庫..." -ForegroundColor Gray
git push origin main 2>&1 | Out-Null
Write-Host "      ✅ GitHub 同步完成！全球訪客已全面連線至您的本機主機！" -ForegroundColor Green

# 7. 自動開啟瀏覽器
$remoteUrl = "https://rasperkao.github.io/PU_AI_WEB_project/"
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "   🎉 【萬神殿堂 · 專屬 AI 主機】已正式全面上線！         " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  📡 全球安全連線網址 : $publicUrl" -ForegroundColor Cyan
Write-Host "  🧠 當前指派運算模型 : $chosenModel" -ForegroundColor Cyan
Write-Host "  🌐 線上神殿祈福頁面 : $remoteUrl" -ForegroundColor Yellow
Write-Host ""
Write-Host "  💻 正在為您自動啟動瀏覽器..." -ForegroundColor Gray
Start-Process $remoteUrl

Write-Host ""
Write-Host "==========================================================" -ForegroundColor DarkGray
Write-Host "  🔔 提示：請保持此視窗常駐開啟，本視窗即為伺服器守護程序。" -ForegroundColor White
Write-Host "     若要關閉主機服務，請直接按下 [Ctrl + C] 或關閉此視窗。" -ForegroundColor DarkGray
Write-Host "==========================================================" -ForegroundColor DarkGray
Write-Host ""

# 保持進程運行監聽
try {
    while (-not $tunnelProcess.HasExited) {
        Start-Sleep -Seconds 2
    }
} finally {
    if ($tunnelProcess -and -not $tunnelProcess.HasExited) {
        $tunnelProcess.Kill()
    }
    Write-Host "`n神殿主機服務已停止。" -ForegroundColor Gray
}
