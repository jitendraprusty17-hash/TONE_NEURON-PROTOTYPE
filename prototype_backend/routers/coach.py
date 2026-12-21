"""Module 3 (Coach) & Analytics Dashboard Router."""
from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel

from ..config import load_state, save_state
from ..state_helpers import emit_mascot_update, now_iso

router = APIRouter(prefix="/api/v1/coach", tags=["coach"])

DAILY_TIPS = [
    "Lead with shared goals before pointing out errors to lower defensiveness.",
    "Replace 'EOD' or 'ASAP' with a concrete time and time zone for global teams.",
    "When disagreeing in a meeting, validate the speaker's intent before offering an alternative.",
    "In high-context cultures, a brief warm greeting sets a respectful foundation.",
]

EXERCISES = [
    {
        "id": "ex-1",
        "title": "Soften an Urgent Email to a Professor",
        "prompt": "Original: 'You didn't reply to my email. Grade my assignment ASAP.' Which rewrite is best?",
        "options": [
            "Why haven't you graded my assignment yet?",
            "Dear Professor, I wanted to kindly follow up on my assignment submission. Could you let me know when feedback might be available?",
            "Grade my assignment by EOD please.",
        ],
        "correct_index": 1,
        "xp": 25,
        "explanation": "Respectful salutation + polite follow-up avoids blame and preserves academic rapport.",
    },
    {
        "id": "ex-2",
        "title": "Clarify Cross-Cultural Deadlines",
        "prompt": "Original: 'Send the deck by COB.' How should you clarify for a Tokyo-based client?",
        "options": [
            "Send it by 5:00 PM JST on Thursday, if convenient for your team.",
            "Send it COB today.",
            "Just get it done whenever.",
        ],
        "correct_index": 0,
        "xp": 25,
        "explanation": "Specifying time zone (JST) and polite phrasing eliminates ambiguity.",
    },
    {
        "id": "ex-3",
        "title": "Disagree Constructively in a Meeting",
        "prompt": "Original: 'That will never work.' Choose the most constructive alternative:",
        "options": [
            "That's a terrible idea.",
            "I see a potential challenge with scalability here—could we explore a backup option together?",
            "You missed the point completely.",
        ],
        "correct_index": 1,
        "xp": 25,
        "explanation": "Naming the specific concern and inviting collaboration keeps the team aligned.",
    },
]

CULTURAL_LESSONS = [
    {"id": "les-1", "title": "High-Context vs. Low-Context Feedback", "duration": "3 min", "region": "Japan / US"},
    {"id": "les-2", "title": "Academic Hierarchy & Email Etiquette", "duration": "4 min", "region": "India / UK"},
    {"id": "les-3", "title": "Directness Without Rudeness", "duration": "3 min", "region": "Germany / France"},
]


class ExerciseSubmitRequest(BaseModel):
    exercise_id: str
    selected_index: int


@router.get("/dashboard")
def get_coach_dashboard() -> dict:
    state = load_state()
    coach = state["coach"]
    mistakes = coach.get("mistakes", {})
    top_mistakes = sorted(
        [{"category": k, "count": v} for k, v in mistakes.items() if v > 0],
        key=lambda x: x["count"],
        reverse=True,
    )
    recommendations = []
    if mistakes.get("Excessive directness", 0) > 0:
        recommendations.append("Practice adding a brief greeting before action requests.")
    if mistakes.get("Ambiguous deadline", 0) > 0 or mistakes.get("Ambiguous communication", 0) > 0:
        recommendations.append("Replace 'EOD' / 'ASAP' with explicit time zones.")
    if mistakes.get("Rudeness", 0) > 0 or mistakes.get("Aggression", 0) > 0:
        recommendations.append("Use the Protect review gate to reframe high-intensity drafts.")
    if not recommendations:
        recommendations.append("Great momentum! Try a cross-cultural exercise to earn +25 XP.")

    # Older sessions only logged decisions, even when scans changed the score.
    history = coach.get("history", []).copy()
    score = coach.get("score", 74)
    if not history or history[-1]["score"] != score:
        history.append({"label": "Saved score", "score": score, "timestamp": None})
    return {
        "score": score,
        "xp": coach.get("xp", 120),
        "streak_days": coach.get("streak_days", 5),
        "messages_analyzed": coach.get("messages_analyzed", 0),
        "rewrites_applied": coach.get("rewrites_applied", 0),
        "high_risk_prevented": coach.get("high_risk_prevented", 0),
        "common_mistakes": top_mistakes,
        "daily_tips": DAILY_TIPS,
        "recommendations": recommendations,
        "exercises": EXERCISES,
        "completed_exercises": coach.get("completed_exercises", []),
        "history": history[-15:],
        "cultural_lessons": CULTURAL_LESSONS,
        "recent_analyses": state.get("analyses", [])[:8],
    }


@router.post("/exercise/submit")
def submit_exercise(payload: ExerciseSubmitRequest) -> dict:
    state = load_state()
    ex = next((e for e in EXERCISES if e["id"] == payload.exercise_id), None)
    if not ex:
        return {"correct": False, "message": "Exercise not found."}
    correct = payload.selected_index == ex["correct_index"]
    coach = state["coach"]
    if correct and ex["id"] not in coach.get("completed_exercises", []):
        coach.setdefault("completed_exercises", []).append(ex["id"])
        coach["xp"] = coach.get("xp", 120) + ex["xp"]
        coach["score"] = min(100, coach.get("score", 74) + 3)
        coach["history"] = (
            coach.get("history", [])
            + [{"label": f"Exercise: {ex['title'][:22]}", "score": coach["score"], "timestamp": now_iso()}]
        )[-15:]
        save_state(state)
        emit_mascot_update(state, "celebrating", f"Exercise passed! +{ex['xp']} XP!", "low")
    return {
        "correct": correct,
        "explanation": ex["explanation"],
        "xp": coach["xp"],
        "score": coach["score"],
    }
