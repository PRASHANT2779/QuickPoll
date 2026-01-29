@echo off
title Node.js Installer
echo Node.js Installation Script
echo This will download and install Node.js LTS version...
echo.

REM Check if running as administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo Please run this script as Administrator!
    echo Right-click the script and select "Run as Administrator"
    pause
    exit /b 1
)

echo Downloading Node.js...
powershell -Command "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.18.0/node-v20.18.0-x64.msi' -OutFile '%TEMP%\node-installer.msi' -UseBasicParsing"

if %errorLevel% neq 0 (
    echo Download failed!
    pause
    exit /b 1
)

echo Download completed successfully!
echo.
echo Installing Node.js...
msiexec /i "%TEMP%\node-installer.msi" /quiet /norestart

if %errorLevel% neq 0 (
    echo Installation failed!
    pause
    exit /b 1
)

echo Installation completed!
echo.
echo Node.js has been installed successfully!
echo Please restart your terminal/IDE and run 'npm run dev' in your project directory
del "%TEMP%\node-installer.msi" 2>nul
pause
