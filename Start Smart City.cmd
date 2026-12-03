@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24 LTS for Windows and then run this file again.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:4181 in Edge or Chrome.
echo Keep this window open during your presentation.
node scripts\serve.mjs
if errorlevel 1 pause
