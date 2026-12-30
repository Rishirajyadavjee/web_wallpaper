@echo off
setlocal
cd /d "%~dp0"
title EyeMotion Launcher

echo ==================================================
echo   EyeMotion - Interactive Animated Eyes ^& Clock
echo ==================================================
echo.

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js / npm was not found in PATH.
    echo Please install Node.js from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [INFO] Installing dependencies for the first time...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
    echo.
)

echo Choose how to start EyeMotion:
echo   [1] Local Dev Server only (http://localhost:5173)
echo   [2] Local Dev Server + Public HTTPS Tunnel (for Phone / Sharing)
echo.
choice /c 12 /n /m "Select an option (1 or 2): "

if errorlevel 2 goto WITH_TUNNEL
if errorlevel 1 goto LOCAL_ONLY

:LOCAL_ONLY
echo.
echo Starting EyeMotion on http://localhost:5173 ...
start "" "http://localhost:5173"
call npm run dev -- --port 5173 --host
goto END

:WITH_TUNNEL
echo.
echo Starting Vite dev server in a new window...
start "EyeMotion Vite Server" cmd /k "cd /d "%~dp0" && npm run dev -- --port 5173 --host"

timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"

echo Starting HTTPS port forwarding tunnel (localhost.run)...
echo Copy the https://*.lhr.life URL shown below to open on your phone.
echo Press Ctrl+C to stop the tunnel.
echo.
ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:localhost:5173 nokey@localhost.run
goto END

:END
endlocal
