@echo off
title ESP32 Studio Desktop App
echo ===================================================
echo   Launching ESP32 Studio Desktop Application...
echo ===================================================
cd /d "%~dp0"
"C:\Users\MOHIT B\AppData\Local\Python\bin\python.exe" app_desktop.py
if errorlevel 1 (
    echo.
    echo Desktop window closed or encountered an issue.
    pause
)
