"""Shared state mutation and real-time mascot/architecture event helpers."""
from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from typing import Any

from fastapi import WebSocket

from .config import load_state, save_state


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


class MascotHub:
    """Manages active WebSocket connections for the desktop mascot & dashboard."""

    def __init__(self) -> None:
        self.connections: set[WebSocket] = set()

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self.connections.add(ws)

    def disconnect(self, ws: WebSocket) -> None:
        self.connections.discard(ws)

    async def broadcast(self, payload: dict[str, Any]) -> None:
        dead: list[WebSocket] = []
        for ws in list(self.connections):
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.connections.discard(ws)


mascot_hub = MascotHub()


def emit_mascot_update(state: dict[str, Any], mascot_state: str, message: str, risk_level: str = "low") -> None:
    """Persist mascot state and schedule a non-blocking WebSocket broadcast."""
    payload = {
        "state": mascot_state,
        "message": message,
        "risk_level": risk_level,
        "updated_at": now_iso(),
    }
    state["mascot"] = payload
    save_state(state)
    try:
        loop = asyncio.get_running_loop()
        loop.create_task(mascot_hub.broadcast({"type": "mascot_state", **payload}))
    except RuntimeError:
        pass


def record_pipeline_trace(
    state: dict[str, Any],
    source_channel: str,
    risk_level: str,
    action: str,
    summary: str,
) -> list[dict[str, str]]:
    """Record a 10-stage pipeline trace for the Interactive System Architecture view."""
    ts = now_iso()
    stages = [
        {"id": "user_comm", "label": "User Communication", "detail": f"Source: {source_channel}", "status": "completed"},
        {"id": "input_capture", "label": "Input Capture", "detail": "Text normalized & sanitized", "status": "completed"},
        {"id": "intel_engine", "label": "Intelligence Engine", "detail": "Rule-based Demo Engine active", "status": "completed"},
        {"id": "tone_detect", "label": "Tone Detection", "detail": summary, "status": "completed"},
        {"id": "cultural_ctx", "label": "Cultural Context Analysis", "detail": f"Profile: {state.get('active_culture', 'United States')}", "status": "completed"},
        {"id": "risk_assess", "label": "Risk Assessment", "detail": f"Risk level: {risk_level.upper()}", "status": "completed"},
        {"id": "protect_coach", "label": "Protect or Coach", "detail": f"Gate: {action}", "status": "completed"},
        {"id": "mascot_notify", "label": "Mascot Notification", "detail": f"Mascot alerted ({risk_level})", "status": "completed"},
        {"id": "user_decision", "label": "User Decision", "detail": "Awaiting or recorded user approval", "status": "completed"},
        {"id": "comm_history", "label": "Communication History", "detail": f"Saved at {ts}", "status": "completed"},
    ]
    state["pipeline_events"] = ([{"timestamp": ts, "channel": source_channel, "stages": stages}] + state.get("pipeline_events", []))[:10]
    save_state(state)
    return stages
