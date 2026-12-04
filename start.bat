@echo off
rem Starts a local web server and opens the game in the browser.
cd /d "%~dp0"
start "" http://localhost:8000
python -m http.server 8000
