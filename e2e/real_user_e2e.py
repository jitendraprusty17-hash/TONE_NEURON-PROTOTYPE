"""End-to-End Real User Workflow Verification for Tone Neuron Prototype."""
from __future__ import annotations

import os
import subprocess
import sys
import time

import httpx


def wait_for_server(base_url: str, timeout: float = 12.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            r = httpx.get(f"{base_url}/health", timeout=1.0)
            if r.status_code == 200:
                return
        except Exception:
            pass
        time.sleep(0.3)
    raise RuntimeError("Prototype server did not become healthy in time.")


def main() -> int:
    port = 8019
    base_url = f"http://127.0.0.1:{port}"
    env = os.environ.copy()
    env["DEMO_MODE"] = "true"

    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "prototype_backend.app:app", "--host", "127.0.0.1", "--port", str(port)],
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        wait_for_server(base_url)
        with httpx.Client(base_url=base_url, timeout=5.0) as client:
            # 1. Dashboard loads
            home = client.get("/")
            assert home.status_code == 200
            assert "Tone Neuron" in home.text

            # 2. Demo login
            login = client.post("/api/v1/auth/demo-login", json={})
            assert login.status_code == 200
            token = login.json()["access_token"]
            assert token

            # 3. Reset demo
            assert client.post("/api/v1/demo/reset").status_code == 200

            # 4. Custom message analysis & risk classification
            an = client.post("/api/v1/analyze", json={"text": "Your work is terrible. Fix it immediately."}).json()
            assert an["risk_level"] == "high"
            assert len(an["pipeline_stages"]) == 10

            # 5. Apply rewrite decision
            dec = client.post(
                "/api/v1/protect/decision",
                json={
                    "original_text": an["text"],
                    "final_text": an["rewrites"]["Professional"],
                    "decision": "apply_rewrite",
                    "risk_level": "high",
                },
            ).json()
            assert dec["recorded"] is True

            # 6. Email simulator protection
            blocked = client.post(
                "/api/v1/emails/send",
                json={
                    "recipient": "Prof. Meera Nair",
                    "recipient_email": "m.nair@university.edu",
                    "subject": "Draft",
                    "body": "Your work is terrible. Fix it immediately.",
                },
            ).json()
            assert blocked["status"] == "blocked_for_review"

            # 7. Meeting transcript analysis
            utt = client.post(
                "/api/v1/meetings/utterance",
                json={"speaker": "Alex (You)", "text": "That will never work. You missed the whole point.", "culture": "Japan"},
            ).json()
            assert utt["entry"]["risk_level"] in ("medium", "high")

            # 8. Cultural intelligence & TonePersona
            assert client.post("/api/v1/cultures/select", json={"culture": "Japan"}).status_code == 200
            ad = client.post("/api/v1/personas/adapt", json={"text": "Can you send me the figures by EOD?", "persona_id": "intl_client"}).json()
            assert ad["adaptation"]["effective_culture"] == "Japan"

            # 9. Coaching stats updated & Mascot state updated
            dash = client.get("/api/v1/coach/dashboard").json()
            assert dash["messages_analyzed"] >= 2
            mascot = client.get("/api/v1/mascot/state").json()
            assert mascot["state"] in ("idle", "happy", "concerned", "warning", "celebrating", "thinking")

            # 10. Presentation scenarios & Demo Reset
            scenarios = client.get("/api/v1/demo/scenarios").json()["scenarios"]
            assert len(scenarios) == 5
            assert client.post("/api/v1/demo/reset").status_code == 200

        print("E2E real_user_e2e.py PASSED all 10 workflow checks!")
        return 0
    finally:
        proc.terminate()
        proc.wait(timeout=5)


if __name__ == "__main__":
    raise SystemExit(main())
