"""Start the app: python run.py  (the start.sh / start.bat scripts do this for you)."""
import os
import threading
import webbrowser

import uvicorn

HOST = "127.0.0.1"  # this computer only, never the network
PORT = int(os.environ.get("SCHOOL_LLM_PORT", "8765"))

if __name__ == "__main__":
    url = f"http://{HOST}:{PORT}"
    print(f"\n  Local LLM for school is running at {url}\n  (Press Ctrl+C to stop.)\n")
    if os.environ.get("SCHOOL_LLM_NO_BROWSER") != "1":
        threading.Timer(1.5, lambda: webbrowser.open(url)).start()
    uvicorn.run("schoolllm.main:app", host=HOST, port=PORT, log_level="warning")
