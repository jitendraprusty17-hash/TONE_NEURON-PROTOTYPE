"""Online Meeting Communication Assistant Router."""
from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter
from pydantic import BaseModel

from ..config import load_state, save_state
from ..intelligence.analyzer import analyze_communication
from ..state_helpers import emit_mascot_update, now_iso, record_pipeline_trace

router = APIRouter(prefix="/api/v1/meetings", tags=["meetings"])

MEETING_SCENARIOS = [
    {
        "id": "interrupting",
        "title": "Interrupting Another Speaker",
        "speaker": "Alex (You)",
        "text": "Wait, stop talking—that will never work. You missed the whole point.",
        "issue": "Interrupting & Dismissive",
    },
    {
        "id": "aggressive_disagreement",
        "title": "Aggressive Disagreement",
        "speaker": "Alex (You)",
        "text": "This architecture is terrible and completely useless. Fix it immediately.",
        "issue": "Aggressive Disagreement",
    },
    {
        "id": "excessive_directness",
        "title": "Excessively Direct Feedback",
        "speaker": "Alex (You)",
        "text": "You clearly didn't understand the requirements. Redo the slides now.",
        "issue": "Excessive Directness",
    },
    {
        "id": "unprofessional",
        "title": "Unprofessional Remark",
        "speaker": "Alex (You)",
        "text": "Honestly, this whole meeting is annoying and a waste of time. Whatever.",
        "issue": "Unprofessional Tone",
    },
    {
        "id": "cultural_misunderstanding",
        "title": "Cultural Misunderstanding (High-Context Team)",
        "speaker": "Alex (You)",
        "text": "No, that's wrong. Send me the updated numbers by EOD.",
        "issue": "Blunt Contradiction & Ambiguous EOD",
    },
]

PARTICIPANTS = [
    {"id": "p1", "name": "Alex Rivera (You)", "role": "Presenter", "culture": "United States", "initials": "AR"},
    {"id": "p2", "name": "Prof. Meera Nair", "role": "Faculty Advisor", "culture": "India", "initials": "MN"},
    {"id": "p3", "name": "Kenji Sato", "role": "Client Lead", "culture": "Japan", "initials": "KS"},
    {"id": "p4", "name": "Hannah Weber", "role": "Systems Architect", "culture": "Germany", "initials": "HW"},
]


class UtteranceRequest(BaseModel):
    speaker: str = "Alex (You)"
    text: str
    culture: str = "Japan"


@router.get("/overview")
def get_meeting_overview() -> dict:
    state = load_state()
    return {
        "participants": PARTICIPANTS,
        "scenarios": MEETING_SCENARIOS,
        "transcript": state.get("meeting_transcript", []),
    }


@router.post("/utterance")
def analyze_utterance(payload: UtteranceRequest) -> dict:
    state = load_state()
    analysis = analyze_communication(payload.text, culture=payload.culture)
    entry = {
        "id": f"utt-{uuid4().hex[:8]}",
        "speaker": payload.speaker,
        "text": payload.text,
        "risk_score": analysis["risk_score"],
        "risk_level": analysis["risk_level"],
        "tone": analysis["tone_classification"],
        "private_suggestion": analysis["rewrites"]["Diplomatic"],
        "explanations": analysis["explanations"],
        "timestamp": now_iso(),
    }
    state["meeting_transcript"] = (state.get("meeting_transcript", []) + [entry])[-40:]
    state["coach"]["messages_analyzed"] = state["coach"].get("messages_analyzed", 0) + 1
    save_state(state)

    if analysis["risk_level"] == "high":
        emit_mascot_update(
            state,
            "warning",
            f"Private meeting alert: '{analysis['tone_classification']}'. Try: {analysis['rewrites']['Diplomatic']}",
            "high",
        )
    elif analysis["risk_level"] == "medium":
        emit_mascot_update(
            state,
            "concerned",
            f"Private tip: Soften phrasing for {payload.culture} context.",
            "medium",
        )
    else:
        emit_mascot_update(state, "happy", "Constructive meeting contribution!", "low")

    record_pipeline_trace(
        state,
        source_channel="meeting_assistant",
        risk_level=analysis["risk_level"],
        action="private_coaching_whisper",
        summary=analysis["tone_classification"],
    )
    return {"entry": entry, "analysis": analysis}


@router.get("/summary")
def get_meeting_summary() -> dict:
    state = load_state()
    transcript = state.get("meeting_transcript", [])
    total = len(transcript)
    high = sum(1 for t in transcript if t["risk_level"] == "high")
    medium = sum(1 for t in transcript if t["risk_level"] == "medium")
    low = total - high - medium
    avg_risk = round(sum(t["risk_score"] for t in transcript) / total, 1) if total else 0
    return {
        "total_utterances": total,
        "high_risk_count": high,
        "medium_risk_count": medium,
        "low_risk_count": low,
        "average_risk_score": avg_risk,
        "recommendation": (
            "Great collaborative tone overall."
            if high == 0 and medium <= 1
            else "Consider pausing before sharp disagreements and using diplomatic phrasing."
        ),
    }


@router.post("/clear")
def clear_meeting() -> dict:
    state = load_state()
    state["meeting_transcript"] = []
    save_state(state)
    return {"cleared": True}
