# Tone Neuron Faculty Demo Prototype - One-Command Startup Script
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "=== Tone Neuron Prototype Launcher ===" -ForegroundColor Cyan

# 1. Validate Python
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Python is not installed or not on PATH." -ForegroundColor Red
    exit 1
}

# 2. Configure Demo Mode
$env:DEMO_MODE = "true"
$env:PROTOTYPE_HOST = "127.0.0.1"
$env:PROTOTYPE_PORT = "8000"

$PidDir = Join-Path $Root "prototype_data"
New-Item -ItemType Directory -Force -Path $PidDir | Out-Null

# 3. Start Backend Server
Write-Host "Starting FastAPI prototype backend on http://127.0.0.1:8000 ..." -ForegroundColor Yellow
$BackendProc = Start-Process -FilePath "python" -ArgumentList "-m uvicorn prototype_backend.app:app --host 127.0.0.1 --port 8000" -PassThru -WindowStyle Minimized
$BackendProc.Id | Out-File -FilePath (Join-Path $PidDir "backend.pid") -Encoding ascii

# 4. Health check
$Ready = $false
for ($i = 0; $i -lt 25; $i++) {
    try {
        $resp = Invoke-RestMethod -Uri "http://127.0.0.1:8000/health" -TimeoutSec 2
        if ($resp.status -eq "ok") { $Ready = $true; break }
    } catch {}
    Start-Sleep -Milliseconds 400
}

if (-not $Ready) {
    Write-Host "ERROR: Backend failed to respond on http://127.0.0.1:8000/health" -ForegroundColor Red
    exit 1
}
Write-Host "Backend healthy (DEMO_MODE=true)." -ForegroundColor Green

# 5. Start Floating Desktop Mascot
Write-Host "Starting Neuro desktop mascot..." -ForegroundColor Yellow
$MascotProc = Start-Process -FilePath "python" -ArgumentList "mascot/mascot_app.py" -PassThru
$MascotProc.Id | Out-File -FilePath (Join-Path $PidDir "mascot.pid") -Encoding ascii

# 6. Open Dashboard in Default Browser
Write-Host "Opening dashboard at http://127.0.0.1:8000 ..." -ForegroundColor Cyan
Start-Process "http://127.0.0.1:8000"

Write-Host "Prototype is running! Run .\stop_prototype.ps1 to stop all services." -ForegroundColor Green
