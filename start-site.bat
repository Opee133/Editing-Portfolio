@echo off
title Ydan Ganosa - local site
cd /d "%~dp0scrollcraft\builds\ydan-timeline"
echo Starting your site at http://127.0.0.1:4501/
echo Keep this window open while you browse. Close it to stop the site.
echo.
start "" "http://127.0.0.1:4501/"
python serve.py
pause
