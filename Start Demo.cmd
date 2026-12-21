@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 goto offline
node backend\server.cjs --open
if not errorlevel 1 exit /b
:offline
start "" "%~dp0Tone Neuron Demo.html"
