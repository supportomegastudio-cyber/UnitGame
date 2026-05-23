@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Nexus Siege - Start
color 0B

echo.
echo  ========================================
echo    NEXUS SIEGE - PvE Campaign
echo  ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    color 0C
    echo  [ERROR] Node.js is not installed.
    echo  Install from: https://nodejs.org
    echo.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    color 0C
    echo  [ERROR] npm is not available.
    echo  Reinstall Node.js. npm is bundled with Node.js.
    echo.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo  [1/3] Installing dependencies - first run only...
    call npm install
    if errorlevel 1 (
        color 0C
        echo  [ERROR] npm install failed.
        echo.
        pause
        exit /b 1
    )
) else (
    echo  [1/3] Dependencies OK
)

echo  [2/3] Building latest game...
call npm run build
if errorlevel 1 (
    color 0C
    echo  [ERROR] Build failed.
    echo.
    pause
    exit /b 1
)

set PORT=8080
call :choose_port
if errorlevel 1 exit /b 1
set URL=http://localhost:%PORT%

echo  [3/3] Launching server...
echo.
echo  Play at:  %URL%
echo  Stop with: Ctrl+C in this window
echo.

timeout /t 1 /nobreak >nul
start "" "%URL%"

:serve_loop
call npm run preview -- --host localhost --port %PORT% --strictPort
set EXITCODE=%ERRORLEVEL%
echo.
echo  Server process ended (exit code: %EXITCODE%).
echo.
echo  R = restart server, Q = quit
choice /c RQ /n /m "  Choose: "
if errorlevel 2 goto :done
goto :serve_loop

:done
echo.
echo  Launcher closed.
pause
exit /b 0

:choose_port
for %%P in (8080 8081 8082 8083 8084) do (
    netstat -ano | findstr /R /C:":%%P .*LISTENING" >nul
    if errorlevel 1 (
        set PORT=%%P
        exit /b 0
    )
)
color 0C
echo  [ERROR] Ports 8080-8084 are busy.
echo  Close old server windows and run again.
echo.
pause
exit /b 1
