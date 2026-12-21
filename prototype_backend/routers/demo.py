"""Presentation Mode, Demo Reset, Health & Architecture Metadata Router."""
from __future__ import annotations

from fastapi import APIRouter

from ..config import DEMO_MODE, POSTGRES_URL, REDIS_URL, load_state, reset_state
from ..state_helpers import emit_mascot_update

router = APIRouter(prefix="/api/v1/demo", tags=["demo"])

PRESENTATION_SCENARIOS = [
    {
        "id": 1,
        "title": "Scenario 1: Rude Email to a Professor",
        "channel": "email",
        "target_view": "email",
        "culture": "India",
        "persona_id": "professor",
        "recipient": "Prof. Meera Nair",
        "recipient_email": "m.nair@university.edu",
        "subject": "Project Feedback Needed",
        "sample_text": "Your work is terrible. Fix it immediately.",
        "talking_points": [
            "Demonstrates Module 1 (Detect): flags Rudeness + Aggression (High Risk).",
            "Demonstrates Module 2 (Protect): intercepts Send and requires user confirmation.",
            "Mascot transitions to Warning state and suggests a respectful rewrite.",
        ],
    },
    {
        "id": 2,
        "title": "Scenario 2: Cross-Cultural Communication with an International Client",
        "channel": "culture",
        "target_view": "culture",
        "culture": "Japan",
        "persona_id": "intl_client",
        "sample_text": "Can you send me the figures by EOD?",
        "talking_points": [
            "Shows how 'EOD' creates time-zone ambiguity across global teams.",
            "Displays Japan contextual guidance (high-context, harmony-oriented).",
            "Individual preference override remains available.",
        ],
    },
    {
        "id": 3,
        "title": "Scenario 3: Aggressive Communication During a Meeting",
        "channel": "meeting",
        "target_view": "meeting",
        "culture": "Japan",
        "persona_id": "colleague",
        "sample_text": "That will never work. You missed the whole point.",
        "talking_points": [
            "Presenter enters spoken line into the Meeting Assistant.",
            "Private coaching whisper appears without blocking the meeting.",
            "Desktop mascot alerts privately with a diplomatic alternative.",
        ],
    },
    {
        "id": 4,
        "title": "Scenario 4: Personalized Communication Using TonePersona",
        "channel": "persona",
        "target_view": "persona",
        "culture": "United States",
        "persona_id": "manager",
        "sample_text": "You clearly didn't understand the instructions. Fix this immediately.",
        "talking_points": [
            "Compares the exact same message rewritten for Professor, Manager, Colleague, and International Client.",
            "Preferences (verbosity, formality, directness, structure) persist locally.",
        ],
    },
    {
        "id": 5,
        "title": "Scenario 5: Communication Coaching & Improvement Tracking",
        "channel": "coach",
        "target_view": "coach",
        "culture": "United States",
        "persona_id": "colleague",
        "sample_text": "I already asked twice. Send me the report today.",
        "talking_points": [
            "Shows live session Communication Score, XP, Streak, and Common Mistakes.",
            "Reflects actual interactions performed during this faculty demo.",
        ],
    },
]


@router.get("/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "demo_mode": DEMO_MODE,
        "ml_engine": "rule-based-demo (simulated)",
        "postgres_configured": bool(POSTGRES_URL),
        "redis_configured": bool(REDIS_URL),
        "persistence": "local_json_fallback" if DEMO_MODE else "postgres_redis",
    }


@router.get("/scenarios")
def get_scenarios() -> dict:
    return {"scenarios": PRESENTATION_SCENARIOS}


@router.post("/reset")
def reset_demo() -> dict:
    state = reset_state()
    emit_mascot_update(state, "idle", "Demo reset! Ready for a fresh presentation.", "low")
    return {"reset": True, "state": state}


@router.get("/overview")
def get_overview() -> dict:
    state = load_state()
    return {
        "coach": state["coach"],
        "recent_analyses": state.get("analyses", [])[:5],
        "sent_emails_count": len(state.get("sent_emails", [])),
        "meeting_utterances_count": len(state.get("meeting_transcript", [])),
        "mascot": state.get("mascot"),
        "active_culture": state.get("active_culture"),
        "active_persona_id": state.get("active_persona_id"),
    }
