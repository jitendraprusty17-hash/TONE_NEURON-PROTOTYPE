"""Module 1 (Detect) & Module 2 (Protect) API Router."""
from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel, Field

from ..config import load_state, save_state
from ..intelligence.analyzer import analyze_communication
from ..intelligence.persona import adapt_message_for_persona
from ..state_helpers import emit_mascot_update, now_iso, record_pipeline_trace

router = APIRouter(prefix="/api/v1", tags=["intelligence"])


class AnalyzeRequest(BaseModel):
    text: str = Field(..., max_length=2000)
    channel: str = "analyzer"
    culture: str | None = None
    persona_id: str | None = None


class ProtectDecisionRequest(BaseModel):
    original_text: str
    final_text: str
    decision: str  # apply_rewrite | edit_manual | send_anyway | cancel
    risk_level: str = "low"
    channel: str = "analyzer"


@router.post("/analyze")
def analyze_text(payload: AnalyzeRequest) -> dict:
    state = load_state()
    culture = payload.culture or state.get("active_culture", "United States")
    persona_id = payload.persona_id or state.get("active_persona_id", "professor")
    persona = next((p for p in state.get("persona_profiles", []) if p["id"] == persona_id), None)

    result = analyze_communication(payload.text, culture=culture)
    adapted = adapt_message_for_persona(
        result["rewrites"],
        persona=persona,
        culture=culture,
        culture_override=state.get("culture_override"),
    )
    result["persona_adaptation"] = adapted
    result["culture"] = culture

    if payload.text.strip():
        coach = state["coach"]
        coach["messages_analyzed"] = coach.get("messages_analyzed", 0) + 1
        for cat in result["detected_categories"]:
            coach["mistakes"][cat] = coach["mistakes"].get(cat, 0) + 1
        # Update score gently based on risk
        delta = 1 if result["risk_level"] == "low" else (-1 if result["risk_level"] == "high" else 0)
        coach["score"] = max(40, min(100, coach.get("score", 74) + delta))
        coach["history"] = (coach.get("history", []) + [{
            "label": f"{result['risk_level'].title()} risk scan ({result['risk_score']}/100 risk)",
            "score": coach["score"],
            "timestamp": now_iso(),
        }])[-15:]

        state["analyses"] = (
            [
                {
                    "text": payload.text[:160],
                    "risk_score": result["risk_score"],
                    "risk_level": result["risk_level"],
                    "tone": result["tone_classification"],
                    "channel": payload.channel,
                    "timestamp": now_iso(),
                }
            ]
            + state.get("analyses", [])
        )[:30]

        if result["risk_level"] == "high":
            emit_mascot_update(
                state,
                "warning",
                f"High risk ({result['risk_score']}/100): {result['tone_classification']}. Want a calmer rewrite?",
                "high",
            )
        elif result["risk_level"] == "medium":
            emit_mascot_update(
                state,
                "concerned",
                f"Medium risk ({result['risk_score']}/100): {result['tone_classification']}. Review suggested rewrite.",
                "medium",
            )
        else:
            emit_mascot_update(
                state,
                "happy",
                "Looks clear and respectful! Ready to send.",
                "low",
            )

        stages = record_pipeline_trace(
            state,
            source_channel=payload.channel,
            risk_level=result["risk_level"],
            action=result["protection_action"],
            summary=result["tone_classification"],
        )
        result["pipeline_stages"] = stages

    return result


@router.post("/protect/decision")
def record_protect_decision(payload: ProtectDecisionRequest) -> dict:
    state = load_state()
    coach = state["coach"]

    if payload.decision == "apply_rewrite":
        coach["rewrites_applied"] = coach.get("rewrites_applied", 0) + 1
        coach["xp"] = coach.get("xp", 120) + 15
        coach["score"] = min(100, coach.get("score", 74) + 2)
        if payload.risk_level == "high":
            coach["high_risk_prevented"] = coach.get("high_risk_prevented", 0) + 1
        emit_mascot_update(state, "celebrating", "Awesome! Rewrite applied (+15 XP).", "low")
    elif payload.decision == "cancel":
        if payload.risk_level == "high":
            coach["high_risk_prevented"] = coach.get("high_risk_prevented", 0) + 1
        if payload.risk_level in ("medium", "high"):
            coach["xp"] = coach.get("xp", 120) + 10
        emit_mascot_update(state, "thinking", "Good pause. Take a moment to refine your message.", "low")
    elif payload.decision == "edit_manual":
        coach["xp"] = coach.get("xp", 120) + 5
        emit_mascot_update(state, "thinking", "Editing manually — I'm here if you want another scan.", "low")
    elif payload.decision == "send_anyway":
        emit_mascot_update(state, "idle", "Message sent as written per your decision.", payload.risk_level)

    coach["history"] = (
        coach.get("history", [])
        + [{"label": payload.decision.replace("_", " ").title(), "score": coach["score"], "timestamp": now_iso()}]
    )[-15:]

    entry = {
        "decision": payload.decision,
        "risk_level": payload.risk_level,
        "channel": payload.channel,
        "timestamp": now_iso(),
    }
    state["decisions"] = ([entry] + state.get("decisions", []))[:30]
    save_state(state)
    return {"recorded": True, "coach": coach, "decision": entry}


@router.get("/pipeline/events")
def get_pipeline_events() -> dict:
    state = load_state()
    return {"events": state.get("pipeline_events", [])}
