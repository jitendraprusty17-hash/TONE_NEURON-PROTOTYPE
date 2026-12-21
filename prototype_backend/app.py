"""FastAPI Application Entrypoint for Tone Neuron Faculty Demo Prototype."""
from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .config import BASE_DIR, DEMO_MODE
from .routers import analyze, auth, coach, culture_persona, demo, email_sim, mascot_ws, meeting

FRONTEND_DIR = BASE_DIR / "prototype_frontend"

app = FastAPI(
    title="Tone Neuron — Faculty Demo Prototype API",
    version="0.9.0-demo",
    description="Isolated demonstration backend (rule-based simulated intelligence + local persistence).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(analyze.router)
app.include_router(email_sim.router)
app.include_router(meeting.router)
app.include_router(culture_persona.router)
app.include_router(coach.router)
app.include_router(demo.router)
app.include_router(mascot_ws.router)


@app.get("/health")
def root_health() -> dict:
    return {"status": "ok", "demo_mode": DEMO_MODE}


if FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")
    app.mount("/studio", StaticFiles(directory=str(BASE_DIR / "frontend"), html=True), name="studio")
    app.mount("/shared", StaticFiles(directory=str(BASE_DIR / "shared")), name="shared")


@app.get("/")
def serve_dashboard() -> FileResponse:
    return FileResponse(FRONTEND_DIR / "index.html")
