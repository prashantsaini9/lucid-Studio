@echo off
title Lucid Icons Universal API & CDN
if exist "%~dp0..\server" (
    cd /d "%~dp0..\server"
) else (
    cd /d "%~dp0server"
)
echo ========================================================
echo Starting Lucid Icons Universal API on http://localhost:5000...
echo Swagger Documentation: http://localhost:5000/docs
echo Keep-Alive Ping:       http://localhost:5000/ping
echo ========================================================
start http://localhost:5000/docs
call npm start
pause
