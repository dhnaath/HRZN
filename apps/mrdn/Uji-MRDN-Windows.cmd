@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js 22.18 atau lebih baru diperlukan untuk server MRDN.
  pause
  exit /b 1
)
node.exe scripts\check-device.mjs
pause
