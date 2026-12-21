"""Start the local dashboard and open the studio once the server is ready."""
import threading
import time
import urllib.request
import webbrowser

import uvicorn

URL = "http://127.0.0.1:8000"


def running():
    try:
        with urllib.request.urlopen(URL + "/studio/voice.js", timeout=0.5) as response:
            return b"sampleWave" in response.read()
    except OSError:
        return False


def open_studio():
    for _ in range(40):
        if running():
            webbrowser.open(URL + "/studio/")
            return
        time.sleep(0.25)


if __name__ == "__main__":
    if running():
        open_studio()
    else:
        threading.Thread(target=open_studio, daemon=True).start()
        uvicorn.run("prototype_backend.app:app", host="127.0.0.1", port=8000)
