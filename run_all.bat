@echo off
title Lucid Studio Fullstack Launcher
cd /d "%~dp0"
echo Starting Backend API (Port 5000)...
start "Lucid API Server" run_backend.bat
timeout /t 2 /nobreak >nul
echo Starting Web Studio (Port 3000)...
start "Lucid Web Studio" run_web.bat
echo Both services are launching!
