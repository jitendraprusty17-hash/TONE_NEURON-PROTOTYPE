"""Comprehensive pytest suite for Tone Neuron Faculty Demo Prototype."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from prototype_backend.app import app
from prototype_backend.config import reset_state

client = TestClient(app)


@pytest.fixture(autouse=True)
def clean_demo_state():
    reset_state()
    yield
    reset_state()


def test_health_and_dashboard_serve():
    r = client.get("/api/v1/demo/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert data["demo_mode"] is True

    home = client.get("/")
    assert home.status_code == 200
    assert "Tone Neuron" in home.text


def test_demo_authentication():
    bad = client.post("/api/v1/auth/demo-login", json={"email": "demo@toneneuron.edu", "password": "wrong"})
    assert bad.status_code == 401

    ok = client.post("/api/v1/auth/demo-login", json={"email": "demo@toneneuron.edu", "password": "faculty2026"})
    assert ok.status_code == 200
    token = ok.json()["access_token"]

    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["user"]["is_demo_account"] is True


def test_detect_and_protect_high_risk_message():
    r = client.post(
        "/api/v1/analyze",
        json={"text": "Your work is terrible. Fix it immediately.", "channel": "analyzer"},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["is_simulated_ml"] is True
    assert data["risk_level"] == "high"
    assert data["risk_score"] >= 70
    assert "Rudeness" in data["detected_categories"]
    assert data["protection_action"] == "hold_and_confirm"
    assert len(data["hits"]) >= 2
    assert "I noticed some areas" in data["rewrites"]["Professional"]

    # Mascot should be in warning state
    mascot = client.get("/api/v1/mascot/state").json()
    assert mascot["state"] == "warning"


def test_score_history_tracks_scans_and_rewrites():
    text = "Your work is terrible. Fix it immediately."
    result = client.post("/api/v1/analyze", json={"text": text}).json()
    rewrite = result["rewrites"]["Professional"]
    coach = client.get("/api/v1/coach/dashboard").json()
    assert coach["history"][-1]["score"] == coach["score"] == 73
    response = client.post("/api/v1/protect/decision", json={
        "original_text": text, "final_text": rewrite, "decision": "apply_rewrite",
        "risk_level": "high", "channel": "analyzer",
    })
    assert response.status_code == 200
    revised = client.post("/api/v1/analyze", json={"text": rewrite}).json()
    assert revised["risk_score"] < result["risk_score"]
    coach = client.get("/api/v1/coach/dashboard").json()
    assert [p["score"] for p in coach["history"]] == [74, 73, 75, 76]
    assert coach["score"] == 76


def test_custom_user_input_and_sarcasm_detection():
    r = client.post(
        "/api/v1/analyze",
        json={"text": "Great job missing the deadline again! 🙄"},
    )
    assert r.status_code == 200
    data = r.json()
    assert "Sarcasm" in data["detected_categories"]
    assert data["risk_level"] in ("medium", "high")


def test_email_simulator_protection_and_override():
    blocked = client.post(
        "/api/v1/emails/send",
        json={
            "recipient": "Prof. Meera Nair",
            "recipient_email": "m.nair@university.edu",
            "subject": "Feedback",
            "body": "Your work is terrible. Fix it immediately.",
            "confirmed_override": False,
        },
    )
    assert blocked.status_code == 200
    assert blocked.json()["status"] == "blocked_for_review"
    assert blocked.json()["requires_confirmation"] is True

    sent = client.post(
        "/api/v1/emails/send",
        json={
            "recipient": "Prof. Meera Nair",
            "recipient_email": "m.nair@university.edu",
            "subject": "Feedback",
            "body": "I noticed some areas that could be improved. Could you please review them?",
            "confirmed_override": False,
        },
    )
    assert sent.status_code == 200
    assert sent.json()["status"] == "sent_simulated"
    assert sent.json()["delivery_type"] == "simulated"


def test_meeting_assistant_and_summary():
    r = client.post(
        "/api/v1/meetings/utterance",
        json={"speaker": "Alex (You)", "text": "That will never work. You missed the whole point.", "culture": "Japan"},
    )
    assert r.status_code == 200
    assert r.json()["entry"]["private_suggestion"]

    summary = client.get("/api/v1/meetings/summary").json()
    assert summary["total_utterances"] == 1


def test_cultural_intelligence_and_tone_persona():
    cultures = client.get("/api/v1/cultures").json()["profiles"]
    assert len(cultures) == 7

    sel = client.post(
        "/api/v1/cultures/select",
        json={"culture": "Japan", "override": {"directness": "diplomatic"}},
    )
    assert sel.status_code == 200
    assert sel.json()["active_culture"] == "Japan"

    adapted = client.post(
        "/api/v1/personas/adapt",
        json={"text": "You clearly didn't understand the instructions. Fix this immediately.", "persona_id": "professor"},
    )
    assert adapted.status_code == 200
    assert "Professor" in adapted.json()["adaptation"]["adapted_message"]


def test_coaching_updates_and_demo_reset():
    before = client.get("/api/v1/coach/dashboard").json()
    client.post("/api/v1/analyze", json={"text": "Your work is terrible. Fix it immediately."})
    client.post(
        "/api/v1/protect/decision",
        json={
            "original_text": "Your work is terrible. Fix it immediately.",
            "final_text": "I noticed some areas that could be improved.",
            "decision": "apply_rewrite",
            "risk_level": "high",
        },
    )
    after = client.get("/api/v1/coach/dashboard").json()
    assert after["messages_analyzed"] == before["messages_analyzed"] + 1
    assert after["rewrites_applied"] == before["rewrites_applied"] + 1
    assert after["xp"] > before["xp"]

    ex = client.post("/api/v1/coach/exercise/submit", json={"exercise_id": "ex-1", "selected_index": 1})
    assert ex.status_code == 200
    assert ex.json()["correct"] is True

    reset = client.post("/api/v1/demo/reset")
    assert reset.status_code == 200
    reset_dash = client.get("/api/v1/coach/dashboard").json()
    assert reset_dash["messages_analyzed"] == 0
