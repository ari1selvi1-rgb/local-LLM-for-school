#!/usr/bin/env bash
# Start Local LLM for school on macOS or Linux.  Usage:  ./start.sh
set -e
cd "$(dirname "$0")"

PY=""
for cmd in python3 python; do
  if command -v "$cmd" >/dev/null 2>&1 && "$cmd" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)'; then
    PY="$cmd"; break
  fi
done
if [ -z "$PY" ]; then
  echo "Python 3.10 or newer is needed. Get it from https://www.python.org/downloads/"
  exit 1
fi

if [ ! -d .venv ]; then
  echo "First start: setting things up (only once, needs internet for this step)..."
  "$PY" -m venv .venv
fi
# shellcheck disable=SC1091
. .venv/bin/activate
if [ ! -f .venv/.installed ] || [ requirements.txt -nt .venv/.installed ]; then
  python -m pip install --upgrade pip >/dev/null
  python -m pip install -r requirements.txt
  touch .venv/.installed
fi

if ! command -v ollama >/dev/null 2>&1; then
  echo
  echo "  Note: Ollama (the free local AI) is not installed yet."
  echo "  The app will still open. Install it from https://ollama.com/download"
  echo "  then run:  ollama pull llama3.2:3b   and   ollama pull nomic-embed-text"
  echo
fi

exec python run.py
