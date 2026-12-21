"""Desktop Mascot WebSocket & HTTP Event Router."""
from __future__ import annotations

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

from ..config import load_state
from ..state_helpers import emit_mascot_update, mascot_hub

router = APIRouter(tags=["mascot"])


class MascotEventRequest(BaseModel):
    state: str = "idle"
    message: str
    risk_level: str = "low"


@router.get("/api/v1/mascot/state")
def get_mascot_state() -> dict:
    state = load_state()
    return state.get("mascot", {"state": "idle", "message": "Ready.", "risk_level": "low"})


@router.post("/api/v1/mascot/event")
def post_mascot_event(payload: MascotEventRequest) -> dict:
    state = load_state()
    emit_mascot_update(state, payload.state, payload.message, payload.risk_level)
    return {"ok": True, "mascot": state["mascot"]}


@router.websocket("/ws/mascot")
async def mascot_websocket(ws: WebSocket) -> None:
    await mascot_hub.connect(ws)
    state = load_state()
    await ws.send_json({"type": "mascot_state", **state.get("mascot", {})})
    try:
        while True:
            data = await ws.receive_text()
            if data == "ping":
                await ws.send_json({"type": "pong"})
    except WebSocketDisconnect:
        mascot_hub.disconnect(ws)
