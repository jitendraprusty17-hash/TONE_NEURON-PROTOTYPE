"""Local Gmail-Style Email Simulator with Send Protection (Offline Demo)."""
from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter
from pydantic import BaseModel

from ..config import load_state, save_state
from ..intelligence.analyzer import analyze_communication
from ..state_helpers import emit_mascot_update, now_iso, record_pipeline_trace

router = APIRouter(prefix="/api/v1/emails", tags=["email-simulator"])


class SendEmailRequest(BaseModel):
    recipient: str
    recipient_email: str
    subject: str
    body: str
    culture: str | None = None
    confirmed_override: bool = False


@router.get("")
def list_emails() -> dict:
    state = load_state()
    return {
        "emails": state.get("sent_emails", []),
        "delivery_mode": "local_simulator",
        "note": "Simulated local delivery only. No external emails are sent.",
    }


@router.post("/send")
def send_simulated_email(payload: SendEmailRequest) -> dict:
    state = load_state()
    culture = payload.culture or state.get("active_culture", "United States")
    analysis = analyze_communication(payload.body, culture=culture)

    # Module 2 Protect: Never silently send medium/high risk without explicit confirmation
    if analysis["risk_level"] in ("medium", "high") and not payload.confirmed_override:
        mascot_state = "warning" if analysis["risk_level"] == "high" else "concerned"
        emit_mascot_update(
            state,
            mascot_state,
            f"Send paused ({analysis['risk_level'].upper()} risk). Review suggested rewrite before sending.",
            analysis["risk_level"],
        )
        record_pipeline_trace(
            state,
            source_channel="email_simulator",
            risk_level=analysis["risk_level"],
            action=analysis["protection_action"],
            summary=f"Send intercepted: {analysis['tone_classification']}",
        )
        return {
            "status": "blocked_for_review",
            "requires_confirmation": True,
            "analysis": analysis,
            "delivery_type": "simulated",
        }

    email_record = {
        "id": f"email-{uuid4().hex[:8]}",
        "recipient": payload.recipient,
        "recipient_email": payload.recipient_email,
        "subject": payload.subject,
        "body": payload.body,
        "risk_score": analysis["risk_score"],
        "risk_level": analysis["risk_level"],
        "delivery_type": "simulated",
        "confirmed_override": payload.confirmed_override,
        "timestamp": now_iso(),
    }
    state["sent_emails"] = ([email_record] + state.get("sent_emails", []))[:25]
    state["coach"]["xp"] = state["coach"].get("xp", 120) + 10
    save_state(state)

    emit_mascot_update(
        state,
        "happy",
        f"Simulated email delivered to {payload.recipient} (+10 XP).",
        analysis["risk_level"],
    )
    record_pipeline_trace(
        state,
        source_channel="email_simulator",
        risk_level=analysis["risk_level"],
        action="delivered_simulated",
        summary=f"Email sent ({analysis['risk_level']} risk)",
    )
    return {
        "status": "sent_simulated",
        "requires_confirmation": False,
        "email": email_record,
        "analysis": analysis,
        "delivery_type": "simulated",
    }
