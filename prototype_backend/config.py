"""Configuration and isolated demo state persistence for Tone Neuron Prototype."""
from __future__ import annotations

import json
import os
import threading
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.getenv("TONE_DEMO_DATA", BASE_DIR / "prototype_data"))
STATE_FILE = DATA_DIR / "session_state.json"
_state_lock = threading.RLock()

DEMO_MODE: bool = os.getenv("DEMO_MODE", "true").lower() in {"1", "true", "yes", "on"}
BACKEND_HOST: str = os.getenv("PROTOTYPE_HOST", "127.0.0.1")
BACKEND_PORT: int = int(os.getenv("PROTOTYPE_PORT", "8000"))

DEMO_USER = {
    "id": "demo-faculty-01",
    "email": "demo@toneneuron.edu",
    "name": "Dr. Alex Rivera (Demo)",
    "role": "Faculty Presenter",
    "is_demo_account": True,
}
DEMO_PASSWORD = os.getenv("DEMO_PASSWORD", "faculty2026")
DEMO_TOKEN = "tn-demo-token-faculty-2026"

POSTGRES_URL = os.getenv("DATABASE_URL", "")
REDIS_URL = os.getenv("REDIS_URL", "")


def default_state() -> dict[str, Any]:
    """Return a clean initial demonstration session state."""
    return {
        "analyses": [],
        "decisions": [],
        "sent_emails": [
            {
                "id": "email-seed-1",
                "recipient": "Prof. Meera Nair (Advisor)",
                "recipient_email": "m.nair@university.edu",
                "subject": "Weekly Research Progress Summary",
                "body": "Hello Prof. Nair,\n\nI have uploaded the updated evaluation metrics for this week. Please let me know if you have any feedback before Friday's lab meeting.\n\nBest regards,\nAlex",
                "risk_score": 8,
                "risk_level": "low",
                "delivery_type": "simulated",
                "timestamp": "2026-12-21T09:30:00Z",
            }
        ],
        "meeting_transcript": [],
        "persona_profiles": [
            {
                "id": "professor",
                "name": "Academic Professor",
                "role": "Professor",
                "verbosity": "detailed",
                "formality": "formal",
                "directness": "diplomatic",
                "structure": "context-first",
                "culture": "India",
                "notes": "Respectful salutation, clear academic context, polite request.",
            },
            {
                "id": "manager",
                "name": "Engineering Manager",
                "role": "Manager",
                "verbosity": "concise",
                "formality": "formal",
                "directness": "direct",
                "structure": "action-first",
                "culture": "United States",
                "notes": "Lead with the outcome, state timeline clearly, keep it brief.",
            },
            {
                "id": "colleague",
                "name": "Team Colleague",
                "role": "Colleague",
                "verbosity": "concise",
                "formality": "informal",
                "directness": "diplomatic",
                "structure": "collaborative",
                "culture": "United Kingdom",
                "notes": "Warm, collaborative, avoids blame, invites input.",
            },
            {
                "id": "intl_client",
                "name": "International Client (Tokyo)",
                "role": "International Client",
                "verbosity": "detailed",
                "formality": "formal",
                "directness": "diplomatic",
                "structure": "context-first",
                "culture": "Japan",
                "notes": "High-context politeness, preserves harmony, avoids abrupt imperatives.",
            },
        ],
        "active_persona_id": "professor",
        "active_culture": "United States",
        "culture_override": None,
        "coach": {
            "score": 74,
            "xp": 120,
            "streak_days": 5,
            "rewrites_applied": 0,
            "high_risk_prevented": 0,
            "messages_analyzed": 0,
            "mistakes": {
                "Excessive directness": 2,
                "Urgency pressure": 1,
                "Ambiguous deadline": 1,
                "Blame / accusation": 0,
                "Sarcasm": 0,
                "Unprofessional wording": 0,
            },
            "completed_exercises": [],
            "history": [
                {"label": "Session Start", "score": 74, "timestamp": "2026-12-21T09:00:00Z"}
            ],
        },
        "mascot": {
            "state": "idle",
            "message": "Hi! I'm Neuro. Ready to help you communicate clearly.",
            "risk_level": "low",
            "updated_at": "2026-12-21T09:00:00Z",
        },
        "pipeline_events": [],
    }


def load_state() -> dict[str, Any]:
    """Load persisted demo state from disk, or initialize defaults."""
    # Windows blocks replacement while another request has the file open.
    with _state_lock:
        try:
            with STATE_FILE.open("r", encoding="utf-8") as fh:
                return json.load(fh)
        except (FileNotFoundError, json.JSONDecodeError):
            return reset_state()


def save_state(state: dict[str, Any]) -> None:
    """Persist demo state safely to disk."""
    with _state_lock:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        tmp_file = STATE_FILE.with_suffix(".tmp")
        with tmp_file.open("w", encoding="utf-8") as fh:
            json.dump(state, fh, indent=2, ensure_ascii=False)
        tmp_file.replace(STATE_FILE)


def reset_state() -> dict[str, Any]:
    """Reset demo state to a clean baseline."""
    state = default_state()
    save_state(state)
    return state
