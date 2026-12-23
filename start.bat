@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   AstroSee - Avvio Server Locale (Node.js)
echo ============================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERRORE] Node.js non trovato nel PATH. Installa Node.js oppure usa Python: python -m http.server 8080
  pause
  exit /b 1
)

start "" /b node server.js
timeout /t 1 /nobreak >nul

set /p OPEN_BROWSER="Vuoi aprire http://localhost:8080 nel browser predefinito? [S/N]: "
if /i "%OPEN_BROWSER%"=="S" start "" "http://localhost:8080"
if /i "%OPEN_BROWSER%"=="Y" start "" "http://localhost:8080"

echo.
echo Server attivo su http://localhost:8080 - Chiudi questa finestra o premi CTRL+C per terminare.
pause >nul
