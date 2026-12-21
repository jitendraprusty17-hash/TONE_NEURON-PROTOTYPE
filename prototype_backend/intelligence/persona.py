"""TonePersona Adaptive Communication Engine."""
from __future__ import annotations

from typing import Any

from .culture import get_cultural_profile


def adapt_message_for_persona(
    base_rewrites: dict[str, str],
    persona: dict[str, Any] | None = None,
    culture: str | None = None,
    culture_override: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Adapt a rewritten message to the selected TonePersona and cultural guidance."""
    persona = persona or {
        "id": "default",
        "name": "Default Professional",
        "role": "Colleague",
        "verbosity": "concise",
        "formality": "formal",
        "directness": "diplomatic",
        "structure": "action-first",
        "culture": culture or "United States",
    }

    effective_culture = (culture_override or {}).get("culture") or culture or persona.get("culture", "United States")
    profile = get_cultural_profile(effective_culture)

    # Individual preferences override cultural defaults
    formality = (culture_override or {}).get("formality") or persona.get("formality", "formal")
    directness = (culture_override or {}).get("directness") or persona.get("directness", "diplomatic")
    verbosity = (culture_override or {}).get("verbosity") or persona.get("verbosity", "concise")
    structure = persona.get("structure", "action-first")
    role = persona.get("role", "Colleague")

    if directness == "direct" and formality == "informal":
        core = base_rewrites.get("Direct") or base_rewrites.get("Friendly") or ""
    elif directness == "direct" and formality == "formal":
        core = base_rewrites.get("Professional") or base_rewrites.get("Direct") or ""
    elif formality == "informal":
        core = base_rewrites.get("Friendly") or base_rewrites.get("Professional") or ""
    else:
        core = base_rewrites.get("Diplomatic") or base_rewrites.get("Professional") or ""

    core_clean = core.strip()
    # Strip existing generic greetings if we're wrapping with persona/culture framing
    for prefix in ("Hello,\n\n", "Hey! ", "Hi, "):
        if core_clean.startswith(prefix):
            core_clean = core_clean[len(prefix):].strip()

    if role.lower() == "professor":
        greeting = "Dear Professor," if formality == "formal" else "Hi Professor,"
        closing = "\n\nThank you for your guidance and time." if verbosity == "detailed" else "\n\nThank you."
    elif role.lower() in {"international client", "client"}:
        if effective_culture in {"Japan", "South Korea"}:
            greeting = "Dear Valued Partner,\n\nThank you for your continued collaboration."
            closing = "\n\nPlease let us know what works best for your schedule. Warm regards."
        elif effective_culture == "Germany":
            greeting = "Dear Client,"
            closing = "\n\nBest regards."
        else:
            greeting = "Hello,\n\nI hope this message finds you well."
            closing = "\n\nLooking forward to your thoughts."
    elif role.lower() == "manager":
        greeting = "Hi," if formality == "informal" else "Hello,"
        closing = "\n\nPlease let me know your preferred next step." if verbosity == "detailed" else ""
    else:
        greeting = "Hey," if formality == "informal" else "Hi,"
        closing = "\n\nHappy to discuss this together." if verbosity == "detailed" else ""

    if verbosity == "concise" and structure == "action-first":
        adapted = f"{greeting} {core_clean}{closing}".strip()
    else:
        adapted = f"{greeting}\n\n{core_clean}{closing}".strip()

    return {
        "adapted_message": adapted,
        "applied_persona": persona.get("name", role),
        "effective_culture": effective_culture,
        "preferences_used": {
            "verbosity": verbosity,
            "formality": formality,
            "directness": directness,
            "structure": structure,
            "overridden_by_individual": bool(culture_override),
        },
        "cultural_guidance_note": profile["feedback_recommendations"],
    }
