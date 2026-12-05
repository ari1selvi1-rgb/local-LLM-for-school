@echo off
REM Start Local LLM for school on Windows. Double-click this file.
cd /d "%~dp0"

where py >nul 2>nul && (set PY=py -3) || (set PY=python)
%PY% -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>nul
if errorlevel 1 (
  echo Python 3.10 or newer is needed. Get it from https://www.python.org/downloads/
  echo During install, tick "Add python.exe to PATH".
  pause
  exit /b 1
)

if not exist .venv (
  echo First start: setting things up ^(only once, needs internet for this step^)...
  %PY% -m venv .venv
)
call .venv\Scripts\activate.bat
if not exist .venv\.installed (
  python -m pip install --upgrade pip >nul
  python -m pip install -r requirements.txt || (pause & exit /b 1)
  echo done> .venv\.installed
)

where ollama >nul 2>nul || (
  echo.
  echo   Note: Ollama ^(the free local AI^) is not installed yet.
  echo   The app will still open. Install it from https://ollama.com/download
  echo   then run:  ollama pull llama3.2:3b   and   ollama pull nomic-embed-text
  echo.
)

python run.py
pause
