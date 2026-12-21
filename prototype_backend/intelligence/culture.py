"""Cross-Cultural Communication Intelligence Profiles (Contextual Guidance Only)."""
from __future__ import annotations

from typing import Any

CULTURAL_PROFILES: dict[str, dict[str, Any]] = {
    "India": {
        "country": "India",
        "region": "South Asia",
        "formality_preference": "Moderate to High (especially with senior colleagues, faculty, and clients)",
        "communication_style": "Relationship-oriented and context-aware; indirectness often preserves respect.",
        "etiquette": [
            "Open with a polite greeting or brief check-in before diving into urgent requests.",
            "Show deference to seniority or academic titles (e.g., Prof., Dr., Sir/Ma'am where customary).",
            "Frame critical feedback constructively to protect rapport and mutual respect.",
        ],
        "suggested_greetings": [
            "Dear Prof. [Name], I hope you are doing well.",
            "Hi [Name], hope your week is going smoothly.",
        ],
        "feedback_recommendations": "Pair direct action items with appreciation and avoid abrupt imperatives.",
        "directness_sensitivity": "high",
        "default_tone_bias": "respectful",
        "disclaimer": "Contextual guidance only; individual preferences always take precedence over nationality.",
    },
    "United States": {
        "country": "United States",
        "region": "North America",
        "formality_preference": "Moderate to Casual; friendly professionalism is common.",
        "communication_style": "Explicit, action-oriented, and time-conscious (low-context).",
        "etiquette": [
            "State your main point or request clearly near the beginning.",
            "Use positive framing even when raising concerns ('I noticed...' rather than 'You failed...').",
            "Specify exact dates, times, and time zones rather than vague acronyms.",
        ],
        "suggested_greetings": [
            "Hi [Name],",
            "Hello [Name], hope you're having a great week.",
        ],
        "feedback_recommendations": "Be clear and constructive; lead with solution-focused language.",
        "directness_sensitivity": "medium",
        "default_tone_bias": "clear-friendly",
        "disclaimer": "Contextual guidance only; individual preferences always take precedence over nationality.",
    },
    "United Kingdom": {
        "country": "United Kingdom",
        "region": "Europe",
        "formality_preference": "Polite, understated, and diplomatically hedged.",
        "communication_style": "Indirect politeness; blunt commands or overly intense urgency can feel abrasive.",
        "etiquette": [
            "Soften requests with 'Would you mind...' or 'Could you possibly...'.",
            "Avoid sounding overly demanding or self-aggrandizing.",
            "Watch for understated phrasing—'A bit concerning' may signal a serious issue.",
        ],
        "suggested_greetings": [
            "Dear [Name],",
            "Hi [Name], I hope all is well.",
        ],
        "feedback_recommendations": "Use diplomatic hedging and collaborative phrasing.",
        "directness_sensitivity": "high",
        "default_tone_bias": "diplomatic",
        "disclaimer": "Contextual guidance only; individual preferences always take precedence over nationality.",
    },
    "Japan": {
        "country": "Japan",
        "region": "East Asia",
        "formality_preference": "High; strong emphasis on respect, harmony (wa), and hierarchy.",
        "communication_style": "High-context, indirect, and consensus-oriented; public blame is strongly avoided.",
        "etiquette": [
            "Begin with a respectful greeting and acknowledge the recipient's effort or time.",
            "Avoid flatly saying 'No' or 'This is wrong'; frame issues as shared questions or adjustments.",
            "Provide clear context and allow face-saving ways to resolve misunderstandings.",
        ],
        "suggested_greetings": [
            "Dear [Name]-san, thank you for your continued support.",
            "Hello [Name], I appreciate your time and assistance.",
        ],
        "feedback_recommendations": "Use humble, collaborative wording and avoid singling out individuals for blame.",
        "directness_sensitivity": "very_high",
        "default_tone_bias": "harmonious",
        "disclaimer": "Contextual guidance only; individual preferences always take precedence over nationality.",
    },
    "Germany": {
        "country": "Germany",
        "region": "Europe",
        "formality_preference": "Formal in new or hierarchical relationships; structured and precise.",
        "communication_style": "Low-context, direct, and fact-focused; clarity is valued over small talk.",
        "etiquette": [
            "Use formal titles ('Dear Dr. / Prof.') until invited to use first names.",
            "Be precise, objective, and well-structured without personal attacks.",
            "Separate critique of the work from personal respect for the person.",
        ],
        "suggested_greetings": [
            "Dear [Title] [Last Name],",
            "Hello [Name],",
        ],
        "feedback_recommendations": "Directness is acceptable when grounded in objective facts and free of rudeness.",
        "directness_sensitivity": "low",
        "default_tone_bias": "structured-objective",
        "disclaimer": "Contextual guidance only; individual preferences always take precedence over nationality.",
    },
    "France": {
        "country": "France",
        "region": "Europe",
        "formality_preference": "Formal and articulate; courteous openings and closings matter.",
        "communication_style": "Nuanced, analytical, and expressive; intellectual debate is normal when respectful.",
        "etiquette": [
            "Always include a proper salutation and polite sign-off, even in short emails.",
            "Explain the reasoning behind a request rather than issuing bare commands.",
            "Maintain diplomatic poise when disagreeing.",
        ],
        "suggested_greetings": [
            "Dear [Name],",
            "Hello [Name], I hope this message finds you well.",
        ],
        "feedback_recommendations": "Provide reasoned context and maintain polished, courteous phrasing.",
        "directness_sensitivity": "medium",
        "default_tone_bias": "courteous-analytical",
        "disclaimer": "Contextual guidance only; individual preferences always take precedence over nationality.",
    },
    "South Korea": {
        "country": "South Korea",
        "region": "East Asia",
        "formality_preference": "High; attentiveness to seniority, titles, and relationship warmth.",
        "communication_style": "Context-sensitive and respectful; abrupt or confrontational phrasing damages rapport.",
        "etiquette": [
            "Acknowledge hierarchy and express appreciation before making urgent requests.",
            "Avoid harsh imperatives or blaming language in group settings.",
            "Confirm timelines politely and clearly.",
        ],
        "suggested_greetings": [
            "Dear [Name], I hope you are doing well.",
            "Hello [Name], thank you for your help on this.",
        ],
        "feedback_recommendations": "Frame feedback gently, emphasize shared goals, and show respect.",
        "directness_sensitivity": "very_high",
        "default_tone_bias": "respectful-collaborative",
        "disclaimer": "Contextual guidance only; individual preferences always take precedence over nationality.",
    },
}


def get_cultural_profile(country: str) -> dict[str, Any]:
    """Return a cultural guidance profile, defaulting to United States if unknown."""
    return CULTURAL_PROFILES.get(country, CULTURAL_PROFILES["United States"])


def list_cultural_profiles() -> list[dict[str, Any]]:
    """Return all supported cultural guidance profiles."""
    return list(CULTURAL_PROFILES.values())
