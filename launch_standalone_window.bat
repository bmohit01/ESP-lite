@echo off
title Launching ESP32 Studio Window
echo Launching ESP32 Studio as standalone Desktop Application...
start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app="http://localhost:5173" --window-size=1400,900 --user-data-dir="%LOCALAPPDATA%\ESP32StudioAppProfile"
