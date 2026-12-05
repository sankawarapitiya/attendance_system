@echo off
title Uninstall SpeedFace-V5L Attendance System
echo ====================================================================
echo   Uninstalling SpeedFace-V5L Attendance System
echo ====================================================================
echo.
echo Stopping running server and taskbar tray icon...
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*tray-app.ps1*' -or $_.CommandLine -like '*server.js*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"

echo Removing Desktop, Start Menu, and Startup shortcuts...
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$d=[Environment]::GetFolderPath('Desktop'); $s=[Environment]::GetFolderPath('Startup'); $p=Join-Path ([Environment]::GetFolderPath('Programs')) 'Attendance System'; Remove-Item (Join-Path $d 'Attendance System.lnk') -Force -ErrorAction SilentlyContinue; Remove-Item (Join-Path $s 'Attendance System Tray.lnk') -Force -ErrorAction SilentlyContinue; Remove-Item $p -Recurse -Force -ErrorAction SilentlyContinue"

echo.
echo Shortcuts and auto-start entries removed.
echo NOTE: Your database in data\attendance.db has been preserved for safety.
echo You may manually delete this folder if you no longer need the data.
echo.
pause
