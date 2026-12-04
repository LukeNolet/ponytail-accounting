@echo off
chcp 65001 >nul
title Ponytail Accounting (Canada) - Easy Installer
echo Starting Ponytail Accounting (Canada) Easy Installer...
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
echo.
pause
