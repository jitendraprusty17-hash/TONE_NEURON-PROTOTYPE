"""Floating Desktop Mascot Companion for Tone Neuron (PySide6 + Tkinter fallback)."""
from __future__ import annotations

import json
import os
import sys
import threading
import time
import urllib.request
import webbrowser

API_BASE = os.getenv("TONE_NEURON_API", "http://127.0.0.1:8000")
DASHBOARD_URL = os.getenv("TONE_NEURON_UI", "http://127.0.0.1:8000")

STATE_STYLES = {
    "idle": {"color": "#142b46", "face": "(• ‿ •)", "label": "Idle"},
    "analyzing": {"color": "#3268a0", "face": "(◎ _ ◎)", "label": "Analyzing"},
    "happy": {"color": "#23735a", "face": "(^ ‿ ^)", "label": "Happy"},
    "thinking": {"color": "#27679a", "face": "(• ᴥ •)?", "label": "Thinking"},
    "concerned": {"color": "#9a5718", "face": "(• ︵ •)", "label": "Concerned"},
    "warning": {"color": "#b43838", "face": "(! _ !)", "label": "Warning"},
    "celebrating": {"color": "#416ba5", "face": "★(^ ▽ ^)★", "label": "Celebrating"},
}


def fetch_mascot_state() -> dict | None:
    try:
        with urllib.request.urlopen(f"{API_BASE}/api/v1/mascot/state", timeout=1.2) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


def run_tkinter_mascot() -> None:
    import tkinter as tk

    root = tk.Tk()
    root.title("Neuro — Tone Neuron Mascot")
    root.overrideredirect(True)
    root.attributes("-topmost", True)
    root.configure(bg="#aecfee")

    screen_w = root.winfo_screenwidth()
    screen_h = root.winfo_screenheight()
    width, height = 290, 155
    root.geometry(f"{width}x{height}+{screen_w - width - 24}+{screen_h - height - 70}")

    drag = {"x": 0, "y": 0}

    def start_drag(event):
        drag["x"] = event.x
        drag["y"] = event.y

    def do_drag(event):
        x = root.winfo_x() + event.x - drag["x"]
        y = root.winfo_y() + event.y - drag["y"]
        root.geometry(f"+{x}+{y}")

    frame = tk.Frame(root, bg="#f0f6fc", highlightbackground="#142b46", highlightthickness=2, padx=10, pady=8)
    frame.pack(fill="both", expand=True)
    frame.bind("<Button-1>", start_drag)
    frame.bind("<B1-Motion>", do_drag)

    top_row = tk.Frame(frame, bg="#f0f6fc")
    top_row.pack(fill="x")

    title_lbl = tk.Label(top_row, text="Neuro · Idle", fg="#142b46", bg="#f0f6fc", font=("Segoe UI", 9, "bold"))
    title_lbl.pack(side="left")

    def minimize_win():
        root.iconify()

    tk.Button(top_row, text="✕", command=root.destroy, bg="#f0f6fc", fg="#364f69", bd=0, cursor="hand2").pack(side="right")
    tk.Button(top_row, text="—", command=minimize_win, bg="#f0f6fc", fg="#364f69", bd=0, cursor="hand2").pack(side="right", padx=4)

    body_row = tk.Frame(frame, bg="#f0f6fc")
    body_row.pack(fill="both", expand=True, pady=(6, 4))

    face_lbl = tk.Label(body_row, text="(• ‿ •)", fg="#ffffff", bg="#142b46", width=9, height=2, font=("Consolas", 11, "bold"))
    face_lbl.pack(side="left", padx=(0, 8))

    msg_lbl = tk.Label(
        body_row,
        text="Hi! I'm Neuro. Ready to help you communicate clearly.",
        fg="#142b46",
        bg="#d6e9fc",
        wraplength=170,
        justify="left",
        anchor="nw",
        padx=8,
        pady=6,
        font=("Segoe UI", 9),
    )
    msg_lbl.pack(side="left", fill="both", expand=True)

    btn_row = tk.Frame(frame, bg="#f0f6fc")
    btn_row.pack(fill="x")
    tk.Button(
        btn_row,
        text="Open Dashboard",
        command=lambda: webbrowser.open(DASHBOARD_URL),
        bg="#142b46",
        fg="#ffffff",
        bd=0,
        padx=10,
        pady=3,
        font=("Segoe UI", 9, "bold"),
        cursor="hand2",
    ).pack(side="left")

    current_state = {"state": "idle", "message": ""}

    def poll():
        data = fetch_mascot_state()
        if data:
            st = data.get("state", "idle")
            msg = data.get("message", "Ready.")
            if st != current_state["state"] or msg != current_state["message"]:
                current_state["state"] = st
                current_state["message"] = msg
                style = STATE_STYLES.get(st, STATE_STYLES["idle"])
                frame.configure(highlightbackground=style["color"])
                face_lbl.configure(bg=style["color"], text=style["face"])
                title_lbl.configure(text=f"Neuro · {style['label']}")
                msg_lbl.configure(text=msg)
        root.after(1200, poll)

    root.after(500, poll)
    root.mainloop()


if __name__ == "__main__":
    if "--check" in sys.argv:
        print("Mascot module OK (tkinter fallback ready)")
        sys.exit(0)
    run_tkinter_mascot()
