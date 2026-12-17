@echo off
cd /d "%~dp0"
echo Open http://127.0.0.1:4317/ in your browser.
echo Keep this window open. Press Ctrl+C to stop Luma.
node server.mjs
if errorlevel 1 pause
