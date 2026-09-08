@echo off
title LucideForge Web Studio
cd /d "%~dp0"
echo Starting LucideForge Web Studio on http://localhost:3000...
start http://localhost:3000
call npm run dev
pause
