@echo off
setlocal

cd /d "%~dp0"
set "PORT=5173"
set "PAGE=SAGER%%20Prot%%C3%%B3tipo.html"

where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/%PAGE%"
  py -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%/%PAGE%"
  python -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)

echo Python nao encontrado.
echo Instale o Python em https://www.python.org/downloads/ e marque "Add Python to PATH".
pause
