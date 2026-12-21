# Tone Neuron — Faculty Demonstration Prototype

> **Branch:** `prototype/faculty-demo`  
> **Note:** Production files (`README.md`, `backend/server.cjs`, `frontend/`, `shared/coach.js`, `Tone Neuron Demo.html`) remain intact and isolated.

## 1. Project Objective
Tone Neuron is an intelligent cross-cultural communication assistant designed to detect inappropriate tone, prevent communication mistakes before sending, and coach users toward clearer, more culturally aware communication. This prototype delivers a fast, offline-capable, presentation-ready end-to-end experience for faculty demonstrations.

## 2. Prototype Features
- **Module 1 — Detect (`prototype_backend/intelligence/analyzer.py`)**: Analyzes custom user text for rudeness, aggression, passive aggression, sarcasm, excessive directness, unprofessional language, ambiguity, cultural misunderstandings, emotional tone, and formality.
- **Module 2 — Protect**: Three-tier risk gate (`low` allow, `medium` warn & suggest, `high` hold & require user confirmation) with *Apply Suggested Rewrite*, *Edit Manually*, *Send Anyway*, and *Cancel Sending*. Never silently modifies or sends messages.
- **Module 3 — Coach**: Live session Communication Score, XP, learning streak, common mistakes, daily tips, interactive exercises, cultural lessons, and score history charts.
- **Local Gmail-Style Email Simulator**: Offline-ready compose, tone scan, send interception, and simulated delivery log.
- **Online Meeting Assistant**: Participants, live/scenario transcript, private non-blocking coaching whispers, optional Web Speech API mic input, and meeting summary.
- **Cross-Cultural Intelligence**: Contextual guidance profiles for India, US, UK, Japan, Germany, France, and South Korea, with individual preference overrides.
- **TonePersona**: Adaptive rewriting for Professor, Manager, Colleague, International Client, and custom personas.
- **Desktop Mascot (`mascot/mascot_app.py`)**: Floating always-on-top companion with 7 states (`idle`, `analyzing`, `happy`, `thinking`, `concerned`, `warning`, `celebrating`), speech bubbles, drag-to-reposition, minimize, close, and dashboard launcher.
- **Chrome Extension MV3 (`chrome_extension/`)**: Manifest V3 Gmail compose assistant wired to the local API with offline fallback.
- **Interactive System Architecture & Presentation Mode**: 10-stage live-highlighted pipeline diagram and 5-scenario faculty walkthrough with fullscreen support.

## 3. Installation & Startup
**Prerequisites:** Python 3.11+ (`fastapi`, `uvicorn`, `pydantic`, `httpx`, `pytest`), Windows PowerShell.

**Single-Command Launch:**
```powershell
.\start_prototype.ps1
```
**Stop Services:**
```powershell
.\stop_prototype.ps1
```
**Reset Demo Data:**
```powershell
.\reset_prototype.ps1
```

## 4. Demonstration Credentials
- **Email:** `demo@toneneuron.edu`
- **Password:** `faculty2026`
- Or click **Demo Sign-In** in the top navigation bar.

## 5. Faculty Demonstration Walkthrough
1. Click **Start Faculty Demo** in the top bar to open **Presentation Mode**.
2. **Scenario 1**: Rude email to a professor (`"Your work is terrible. Fix it immediately."`) → High risk, Protect gate, Mascot warning.
3. **Scenario 2**: Cross-cultural client (`"Can you send me the figures by EOD?"`) → Japan context guidance & ambiguity detection.
4. **Scenario 3**: Meeting disagreement → Private non-blocking coaching whisper.
5. **Scenario 4**: TonePersona comparison across Professor, Manager, Colleague, and International Client.
6. **Scenario 5**: Live Coach dashboard & Analytics showing session-derived XP, score trend, and mistake counts.
7. Open **System Architecture** and click **Run Live Trace** to show the 10-stage pipeline.

## 6. Implemented vs. Simulated Features
- **Implemented (Live)**: FastAPI REST + WebSocket APIs, rule-based NLP analyzer, Protect confirmation gate, local JSON persistence, SaaS dashboard, SVG charts, Email simulator, Meeting assistant, Cultural & TonePersona engines, Desktop mascot, Chrome MV3 extension, automated tests.
- **Simulated for Offline Reliability**: ML predictions use deterministic rule-based heuristics (`is_simulated_ml: true`), email delivery is local-only, and PostgreSQL/Redis fall back to `prototype_data/session_state.json` when `DEMO_MODE=true`.

## 7. Troubleshooting
- **Port 8000 busy**: Run `.\stop_prototype.ps1` or set `$env:PROTOTYPE_PORT`.
- **Chrome Extension**: Load `chrome_extension/` via `chrome://extensions` → Enable Developer Mode → *Load unpacked*.

## 8. Returning to Production Development
Switch back to the production branch without affecting any prototype work:
```powershell
git switch main
```
