"""Cross-Cultural Intelligence & TonePersona Adaptive Communication Router."""
from __future__ import annotations

from typing import Any
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..config import load_state, save_state
from ..intelligence.analyzer import analyze_communication
from ..intelligence.culture import get_cultural_profile, list_cultural_profiles
from ..intelligence.persona import adapt_message_for_persona

router = APIRouter(prefix="/api/v1", tags=["culture-and-persona"])


class CultureSelectRequest(BaseModel):
    culture: str
    override: dict[str, Any] | None = None


class PersonaCreateRequest(BaseModel):
    name: str
    role: str
    verbosity: str = "concise"
    formality: str = "formal"
    directness: str = "diplomatic"
    structure: str = "action-first"
    culture: str = "United States"
    notes: str = ""


class PersonaAdaptRequest(BaseModel):
    text: str
    persona_id: str | None = None
    culture: str | None = None


@router.get("/cultures")
def get_cultures() -> dict:
    state = load_state()
    return {
        "profiles": list_cultural_profiles(),
        "active_culture": state.get("active_culture", "United States"),
        "culture_override": state.get("culture_override"),
    }


@router.post("/cultures/select")
def select_culture(payload: CultureSelectRequest) -> dict:
    state = load_state()
    profile = get_cultural_profile(payload.culture)
    state["active_culture"] = profile["country"]
    state["culture_override"] = payload.override
    save_state(state)
    return {
        "active_culture": state["active_culture"],
        "profile": profile,
        "culture_override": state["culture_override"],
    }


@router.get("/personas")
def list_personas() -> dict:
    state = load_state()
    return {
        "personas": state.get("persona_profiles", []),
        "active_persona_id": state.get("active_persona_id", "professor"),
    }


@router.post("/personas")
def create_or_update_persona(payload: PersonaCreateRequest) -> dict:
    state = load_state()
    new_persona = {
        "id": f"persona-{uuid4().hex[:6]}",
        **payload.model_dump(),
    }
    state["persona_profiles"].append(new_persona)
    state["active_persona_id"] = new_persona["id"]
    save_state(state)
    return {"persona": new_persona, "active_persona_id": new_persona["id"]}


@router.post("/personas/{persona_id}/activate")
def activate_persona(persona_id: str) -> dict:
    state = load_state()
    persona = next((p for p in state.get("persona_profiles", []) if p["id"] == persona_id), None)
    if not persona:
        raise HTTPException(status_code=404, detail="Persona not found")
    state["active_persona_id"] = persona_id
    save_state(state)
    return {"active_persona_id": persona_id, "persona": persona}


@router.post("/personas/adapt")
def adapt_with_persona(payload: PersonaAdaptRequest) -> dict:
    state = load_state()
    persona_id = payload.persona_id or state.get("active_persona_id", "professor")
    persona = next((p for p in state.get("persona_profiles", []) if p["id"] == persona_id), None)
    culture = payload.culture or (persona["culture"] if persona else state.get("active_culture", "United States"))
    analysis = analyze_communication(payload.text, culture=culture)
    adaptation = adapt_message_for_persona(
        analysis["rewrites"],
        persona=persona,
        culture=culture,
        culture_override=state.get("culture_override"),
    )
    return {
        "original": payload.text,
        "analysis": analysis,
        "adaptation": adaptation,
        "persona": persona,
    }
