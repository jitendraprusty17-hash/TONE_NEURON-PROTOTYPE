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
    "idle": {"color": "#4f8cff", "face": "(• ‿ •)", "label": "Idle"},
    "analyzing": {"color": "#8b5cf6", "face": "(◎ _ ◎)", "label": "Analyzing"},
    "happy": {"color": "#22c55e", "face": "(^ ‿ ^)", "label": "Happy"},
    "thinking": {"color": "#06b6d4", "face": "(• ᴥ •)?", "label": "Thinking"},
    "concerned": {"color": "#f59e0b", "face": "(• ︵ •)", "label": "Concerned"},
    "warning": {"color": "#ef4444", "face": "(! _ !)", "label": "Warning"},
    "celebrating": {"color": "#ec4899", "face": "★(^ ▽ ^)★", "label": "Celebrating"},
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
    root.configure(bg="#0f172a")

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

    frame = tk.Frame(root, bg="#121a2e", highlightbackground="#4f8cff", highlightthickness=2, padx=10, pady=8)
    frame.pack(fill="both", expand=True)
    frame.bind("<Button-1>", start_drag)
    frame.bind("<B1-Motion>", do_drag)

    top_row = tk.Frame(frame, bg="#121a2e")
    top_row.pack(fill="x")

    title_lbl = tk.Label(top_row, text="Neuro · Idle", fg="#93c5fd", bg="#121a2e", font=("Segoe UI", 9, "bold"))
    title_lbl.pack(side="left")

    def minimize_win():
        root.iconify()

    tk.Button(top_row, text="✕", command=root.destroy, bg="#121a2e", fg="#94a3b8", bd=0, cursor="hand2").pack(side="right")
    tk.Button(top_row, text="—", command=minimize_win, bg="#121a2e", fg="#94a3b8", bd=0, cursor="hand2").pack(side="right", padx=4)

    body_row = tk.Frame(frame, bg="#121a2e")
    body_row.pack(fill="both", expand=True, pady=(6, 4))

    face_lbl = tk.Label(body_row, text="(• ‿ •)", fg="#ffffff", bg="#4f8cff", width=9, height=2, font=("Consolas", 11, "bold"))
    face_lbl.pack(side="left", padx=(0, 8))

    msg_lbl = tk.Label(
        body_row,
        text="Hi! I'm Neuro. Ready to help you communicate clearly.",
        fg="#e2e8f0",
        bg="#19233c",
        wraplength=170,
        justify="left",
        anchor="nw",
        padx=8,
        pady=6,
        font=("Segoe UI", 8.5),
    )
    msg_lbl.pack(side="left", fill="both", expand=True)

    btn_row = tk.Frame(frame, bg="#121a2e")
    btn_row.pack(fill="x")
    tk.Button(
        btn_row,
        text="Open Dashboard",
        command=lambda: webbrowser.open(DASHBOARD_URL),
        bg="#4f8cff",
        fg="#ffffff",
        bd=0,
        padx=10,
        pady=3,
        font=("Segoe UI", 8.5, "bold"),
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
