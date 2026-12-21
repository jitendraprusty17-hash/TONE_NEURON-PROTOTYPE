"""Rule-based Communication Analysis, Risk Scoring, and Rewrite Engine (Demo)."""
from __future__ import annotations

import re
from typing import Any

# Each rule: (category, regex, severity_points, explanation, suggestion)
DETECTION_RULES: list[tuple[str, re.Pattern[str], int, str, str]] = [
    (
        "Rudeness",
        re.compile(
            r"\b(?:terrible|stupid|idiot|ridiculous|useless|awful|pathetic|incompetent|garbage|trash|nonsense|worst)\b",
            re.IGNORECASE,
        ),
        34,
        "Harsh evaluative words can feel personally demeaning and shut down collaboration.",
        "Replace subjective labels with specific, observable areas that need improvement.",
    ),
    (
        "Aggression",
        re.compile(
            r"\b(?:fix (?:it|this) immediately|do it now|or else|shut up|what is wrong with you|unacceptable)\b|[!?]{3,}",
            re.IGNORECASE,
        ),
        32,
        "Forceful commands or excessive punctuation can come across as hostile.",
        "State the urgency calmly with a clear, respectful timeline.",
    ),
    (
        "Aggression",
        re.compile(r"(?:\b[A-Z]{3,}\b\s*){2,}"),
        30,
        "Multiple words in ALL CAPS can read like shouting.",
        "Use standard sentence case to keep the tone calm and professional.",
    ),
    (
        "Passive aggression",
        re.compile(
            r"\b(?:per my last email|as i already stated|already asked (?:twice|before)|if you had bothered|obviously|clearly you didn['’]t|just checking again)\b",
            re.IGNORECASE,
        ),
        26,
        "Phrases that highlight past oversight can sound passive-aggressive and defensive.",
        "Focus on the current next step rather than reminding the reader of a delay.",
    ),
    (
        "Sarcasm",
        re.compile(
            r"(?:🙄|(?:^|\s)/s(?=\s|$)|\b(?:great|nice|wonderful|brilliant|awesome) job (?:missing|breaking|forgetting|ruining)\b|\bthanks(?: a lot)? for (?:nothing|finally|ignoring)\b|\byeah[ ,]+right\b)",
            re.IGNORECASE,
        ),
        28,
        "Ironic praise or sarcasm can cause confusion across cultures and escalate tension.",
        "State your actual concern directly and constructively.",
    ),
    (
        "Excessive directness",
        re.compile(
            r"^(?:send|give|fix|redo|change|reply|finish|explain|update|stop)\b|\byou (?:need to|must|have to)\b|\b(?:never work|missed the whole point)\b",
            re.IGNORECASE,
        ),
        22,
        "Bare imperatives or blunt dismissal without collaborative framing can feel abrupt, especially in high-context cultures.",
        "Add a brief greeting and frame the request or concern collaboratively.",
    ),
    (
        "Unprofessional language",
        re.compile(
            r"\b(?:annoying|hate|sucks|crap|wtf|omg|bro|dude|chill|whatever|lazy)\b",
            re.IGNORECASE,
        ),
        24,
        "Informal or emotionally charged slang reduces professional credibility.",
        "Use neutral, workplace-appropriate phrasing.",
    ),
    (
        "Ambiguous communication",
        re.compile(
            r"\b(?:eod|cob|asap|soon|later|that thing|stuff|maybe|kind of|sort of)\b",
            re.IGNORECASE,
        ),
        12,
        "Acronyms like EOD/COB or vague timing can be interpreted differently across time zones and teams.",
        "Specify an exact time, time zone, or concrete deliverable.",
    ),
    (
        "Potential cultural misunderstanding",
        re.compile(
            r"\b(?:no|wrong|impossible|never work|missed the whole point|you failed|by eod|obviously)\b",
            re.IGNORECASE,
        ),
        16,
        "Blunt contradiction or uncalibrated idioms may be perceived as disrespectful in high-context or hierarchical settings.",
        "Use collaborative framing ('I see a potential challenge with...') to preserve rapport.",
    ),
]

EXACT_DEMO_REWRITES: dict[str, dict[str, Any]] = {
    "your work is terrible. fix it immediately.": {
        "tone": "Hostile & Accusatory",
        "formality": "Low / Blunt",
        "emotional_tone": "Frustrated",
        "rewrites": {
            "Friendly": "I noticed a few areas in the draft that could use another pass. Could we review them together soon?",
            "Professional": "I noticed some areas that could be improved. Could you please review them and share an updated version?",
            "Direct": "Several sections need revision. Please review my notes and send an updated version by tomorrow.",
            "Diplomatic": "Thank you for putting this together. I see a few opportunities to strengthen the work—could you review and share an updated version?",
        },
    },
    "you clearly didn't understand the instructions. fix this immediately.": {
        "tone": "Accusatory & Urgent",
        "formality": "Blunt",
        "emotional_tone": "Impatient",
        "rewrites": {
            "Friendly": "I think we may have read the instructions differently. Could you take another look when you have a moment?",
            "Professional": "There may have been a misunderstanding regarding the instructions. Could you please review them and share an updated version?",
            "Direct": "Please review the instructions and update the highlighted sections today.",
            "Diplomatic": "It looks like there may be a slight gap between the brief and the draft. Could we align on the instructions and update it?",
        },
    },
    "that will never work. you missed the whole point.": {
        "tone": "Dismissive",
        "formality": "Informal / Confrontational",
        "emotional_tone": "Critical",
        "rewrites": {
            "Friendly": "I'm not sure this solves our main goal yet—could we walk through it together?",
            "Professional": "I have concerns about how this approach addresses our primary objective. Could we review the requirements together?",
            "Direct": "I don't think this meets the core objective. Let's revisit the approach.",
            "Diplomatic": "I appreciate the effort here. To make sure we hit our primary goal, could we explore an alternative angle?",
        },
    },
    "can you send me the figures by eod?": {
        "tone": "Ambiguous Timing",
        "formality": "Neutral",
        "emotional_tone": "Matter-of-fact",
        "rewrites": {
            "Friendly": "Could you send me the figures by 5:00 PM in your time zone today? Thanks!",
            "Professional": "Could you please share the figures by the end of your working day today (please confirm your time zone)?",
            "Direct": "Please send the figures by 5:00 PM your local time today.",
            "Diplomatic": "Whenever convenient before the end of your workday today, could you please share the updated figures?",
        },
    },
}


def _capitalize(s: str) -> str:
    return s[:1].upper() + s[1:] if s else s


def _generate_rewrites(text: str) -> dict[str, str]:
    cleaned = text.strip()
    key = re.sub(r"\s+", " ", cleaned.lower())
    if key in EXACT_DEMO_REWRITES:
        return dict(EXACT_DEMO_REWRITES[key]["rewrites"])

    # Deterministic rule-based transformation for arbitrary user text
    body = re.sub(r"[!?]{2,}", ".", cleaned)
    if body.isupper() and len(body) > 4:
        body = body.lower().capitalize()

    replacements = [
        (r"\byour work is terrible\b", "there are some areas in this work that need improvement"),
        (r"\bthis is (?:terrible|stupid|useless|awful|ridiculous|garbage|trash)\b", "this section needs further refinement"),
        (r"\byou (?:clearly|obviously) didn['’]t understand\b", "there may have been a misunderstanding about"),
        (r"\byou missed the whole point\b", "we may need to realign on the main objective"),
        (r"\bthat will never work\b", "I have concerns about whether this approach will meet our goal"),
        (r"\bfix (?:it|this) immediately\b", "please review and share an updated version"),
        (r"\basap\b|\bimmediately\b|\bright now\b", "as soon as possible"),
        (r"\b(?:eod|cob)\b", "the end of your working day"),
        (r"\bper my last email\b|\bas i already stated\b", "following up on my earlier note"),
        (r"\bi already asked (?:twice|before)\b", "I am following up on my previous request"),
        (r"\byou (?:need to|must|have to)\s+", "please "),
        (r"🙄|/s", ""),
    ]
    for pattern, repl in replacements:
        body = re.sub(pattern, repl, body, flags=re.IGNORECASE)

    body = re.sub(r"\s+", " ", body).strip(" .")
    if not body:
        body = "I wanted to follow up on this"
    body_cap = _capitalize(body)

    return {
        "Friendly": f"Hi! {body_cap}. Could we take a look at this when you have a moment? Thanks!",
        "Professional": f"Hello,\n\n{body_cap}. Could you please review this and share an update?",
        "Direct": f"{body_cap}. Please share an update.",
        "Diplomatic": f"Hello,\n\nI appreciate your effort on this. {body_cap}, and I would welcome your thoughts on next steps.",
    }


def analyze_communication(text: str, culture: str = "United States") -> dict[str, Any]:
    """Analyze custom user text across all Detect & Protect dimensions."""
    raw = text or ""
    trimmed = raw.strip()
    if not trimmed:
        return {
            "text": raw,
            "is_simulated_ml": True,
            "engine": "rule-based-demo",
            "tone_classification": "Neutral / Empty",
            "emotional_tone": "Neutral",
            "formality": "Neutral",
            "risk_score": 0,
            "risk_level": "low",
            "detected_categories": [],
            "hits": [],
            "explanations": ["Enter a message to analyze tone, cultural context, and communication risk."],
            "suggested_improvements": [],
            "rewrites": {
                "Friendly": "",
                "Professional": "",
                "Direct": "",
                "Diplomatic": "",
            },
            "protection_action": "allow",
        }

    hits: list[dict[str, Any]] = []
    categories: list[str] = []
    explanations: list[str] = []
    suggestions: list[str] = []
    score = 8  # base baseline

    for category, pattern, points, explanation, suggestion in DETECTION_RULES:
        matched_any = False
        for m in pattern.finditer(raw):
            matched_any = True
            hits.append(
                {
                    "category": category,
                    "phrase": raw[m.start():m.end()],
                    "start": m.start(),
                    "end": m.end(),
                    "severity": "high" if points >= 28 else ("medium" if points >= 18 else "low"),
                    "explanation": explanation,
                }
            )
        if matched_any:
            score += points
            if category not in categories:
                categories.append(category)
            if explanation not in explanations:
                explanations.append(explanation)
            if suggestion not in suggestions:
                suggestions.append(suggestion)

    # Cultural sensitivity adjustment (contextual, never stereotyping)
    if culture in {"Japan", "South Korea", "United Kingdom", "India"} and (
        "Excessive directness" in categories or "Rudeness" in categories
    ):
        score += 8
        if "Potential cultural misunderstanding" not in categories:
            categories.append("Potential cultural misunderstanding")
            explanations.append(
                f"In {culture} business contexts, abrupt or blunt phrasing is more likely to be read as disrespectful."
            )
            suggestions.append("Add a courteous opening and frame the request collaboratively.")

    score = max(0, min(100, score))
    if score >= 70 or any(c in categories for c in ("Rudeness", "Aggression")):
        risk_score = max(score, 72) if any(c in categories for c in ("Rudeness", "Aggression")) else score
        risk_level = "high"
        protection_action = "hold_and_confirm"
    elif score >= 35 or len(categories) >= 2:
        risk_score = max(score, 40)
        risk_level = "medium"
        protection_action = "warn_and_suggest"
    else:
        risk_score = score
        risk_level = "low"
        protection_action = "allow"

    key = re.sub(r"\s+", " ", trimmed.lower())
    exact = EXACT_DEMO_REWRITES.get(key)
    if exact:
        tone_class = exact["tone"]
        emotional_tone = exact["emotional_tone"]
        formality = exact["formality"]
    else:
        if "Aggression" in categories or "Rudeness" in categories:
            tone_class = "Hostile / Confrontational"
            emotional_tone = "Frustrated"
            formality = "Low / Blunt"
        elif "Sarcasm" in categories:
            tone_class = "Sarcastic / Ironic"
            emotional_tone = "Annoyed"
            formality = "Informal"
        elif "Passive aggression" in categories:
            tone_class = "Passive-Aggressive"
            emotional_tone = "Tense"
            formality = "Guarded"
        elif "Excessive directness" in categories:
            tone_class = "Overly Direct"
            emotional_tone = "Urgent"
            formality = "Blunt"
        elif "Ambiguous communication" in categories:
            tone_class = "Ambiguous"
            emotional_tone = "Matter-of-fact"
            formality = "Neutral"
        else:
            tone_class = "Constructive & Clear"
            emotional_tone = "Calm / Professional"
            formality = "Professional"

    if not explanations:
        explanations.append("No high-risk phrasing detected. Your message reads clearly and respectfully.")
    if not suggestions:
        suggestions.append("Message is ready to send. You can still tailor it using TonePersona.")

    hits.sort(key=lambda h: h["start"])

    return {
        "text": raw,
        "is_simulated_ml": True,
        "engine": "rule-based-demo",
        "tone_classification": tone_class,
        "emotional_tone": emotional_tone,
        "formality": formality,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "detected_categories": categories,
        "hits": hits,
        "explanations": explanations,
        "suggested_improvements": suggestions,
        "rewrites": _generate_rewrites(raw),
        "protection_action": protection_action,
    }
