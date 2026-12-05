@echo off
title SpeedFace-V5L Attendance System — Windows Production Setup
echo.
echo Starting SpeedFace-V5L Attendance System Windows Production Installer...
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows\setup-install.ps1"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Installation encountered an error. Please review the message above.
    pause
    exit /b %ERRORLEVEL%
)
echo.
pause
