# Tone Neuron
### AI-Powered Cross-Cultural Communication Assistant

![Status](https://img.shields.io/badge/Status-Prototype-orange) ![Backend](https://img.shields.io/badge/Backend-FastAPI-009688) ![Frontend](https://img.shields.io/badge/Frontend-React-blue)

> Communicate with confidence across cultures, languages and professional environments.

## Overview

Tone Neuron is an AI-powered communication assistant designed to identify potentially inappropriate tone, reduce cross-cultural misunderstandings and help users communicate more effectively in professional emails and online meetings.

This repository represents an early-stage prototype. The authentication and security foundation has been implemented and tested; advanced communication intelligence and client integrations are being developed.

## Problem Statement

Global teams frequently communicate across different cultural backgrounds. A message intended to be direct, humorous or efficient may be interpreted as rude, dismissive or insensitive. Conventional grammar correction tools do not necessarily address contextual tone, cultural etiquette or individual communication preferences.

## Proposed Solution

Tone Neuron is designed around three capabilities:

| Capability | Purpose |
|---|---|
| Detect | Identify tone, contextual ambiguity and potential communication risks. |
| Protect | Warn users before sending potentially harmful messages, with user-controlled review. |
| Coach | Explain communication issues and suggest context-aware alternatives. |

The system aims to learn communication preferences from consented interactions rather than assuming an individual's culture or personality from their name or nationality.

## Prototype Status

| Module | Status |
|---|---|
| Registration and authentication | Implemented and tested |
| Email OTP verification | Implemented and tested |
| Refresh token rotation and replay protection | Implemented and tested |
| Redis-backed temporary memory | Implemented and tested |
| Distributed token-bucket rate limiting | Core implementation tested |
| Weighted computational rate limiting | Core implementation tested |
| Security policy integration | In progress |
| AI tone and context analysis | In development |
| Adaptive communication personas | Planned |
| Gmail extension and send-time protection | Target integration |
| Desktop mascot and meeting assistance | Target integration |
| Personalized coaching dashboard | Target experience |

## System Architecture

The following diagram describes the intended architecture, including components still under development.

```mermaid
flowchart TD
    A[Gmail Extension] --> D[FastAPI Gateway]
    B[Desktop Mascot] --> D
    C[React Dashboard] --> D
    M[Meeting Captions] --> D
    D --> E[Authentication and Rate Limiting]
    E --> F[Communication Intelligence Orchestrator]
    E --> G[(Redis)]
    E --> H[(PostgreSQL)]
    F --> I[ML Inference Service]
    F --> J[Context and Preference Engine]
    I --> K[Risk Assessment and Rewrite Suggestions]
    J --> K
    K --> L[User Review and Feedback]
```

## Intended Communication Workflow

1. A user drafts a message or opts into meeting assistance.
2. The client submits authorized communication context to the API.
3. The intelligence layer evaluates tone, intent and potential ambiguity.
4. A risk assessment determines whether a suggestion or warning is appropriate.
5. The user reviews the explanation and suggested rewrite.
6. Optional feedback helps improve future recommendations.

The user retains control of their communication. Meeting assistance is intended to provide private alerts rather than interrupt conversations.

## Illustrative Prototype Scenario

**Original message:** `You clearly didn't understand the instructions. Fix this immediately.`

**Example risk assessment:** Accusatory wording and potentially aggressive urgency.

**Suggested alternative:** `I think there may have been a misunderstanding in the instructions. Could you review this and make the necessary changes as soon as possible?`

**Coaching explanation:** The alternative preserves urgency while reducing personal blame.

This example illustrates the intended AI experience; it is not a verified output from the current deployed model.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| Persistent database | PostgreSQL |
| Temporary state and rate limiting | Redis |
| Email delivery | Brevo |
| ML service | Separate FastAPI inference service; pretrained NLP models under development |
| Desktop client (target) | PySide6 |
| Browser integration (target) | Chrome Manifest V3 |
| Infrastructure | Docker, Render |
| Testing | Pytest, end-to-end test runner |

## Security and Privacy

- HMAC-SHA256 protection for OTP verification.
- Atomic OTP verification and cumulative security budgets.
- Short-lived authentication-related state in Redis.
- Refresh token rotation and replay detection.
- Distributed token-bucket rate limiting with weighted computational budgets.
- Consent-based communication analysis and data minimization are design goals for upcoming client integrations.

## Getting Started

Clone the repository:

```bash
git clone https://github.com/karthikkb0580-cmd/TONE_NUERON.git
cd TONE_NUERON
python -m venv .venv
```

Activate the environment on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies using the dependency manifests in the repository. Configure PostgreSQL, Redis and any required email or ML service environment variables according to the repository configuration. Never commit credentials or API keys.

The project includes Docker Compose configurations for local infrastructure. Review the current configuration before starting services.

```bash
docker compose up -d --wait postgres redis
```

## Testing and Engineering Progress

Last reported development checkpoint: December 20, 2026.

| Metric | Reported result |
|---|---|
| Automated tests passed | 366 |
| Tests skipped | 1 |
| Warnings | 19 |
| Phase 0 end-to-end authentication | Passed |

Run the test suite from the repository root after configuring dedicated test infrastructure:

```bash
python -m pytest
python e2e/real_user_e2e.py
```

The reported end-to-end run used real test PostgreSQL and Redis infrastructure with simulated email and ML providers. These results do not establish production readiness or ML accuracy.

## Prototype Demonstration

1. Introduce the cross-cultural communication problem.
2. Present the Detect, Protect and Coach concept.
3. Demonstrate registration, OTP verification and login using a configured environment.
4. Explain the security foundation and show the test results.
5. Present the illustrative message-analysis scenario and intended architecture.
6. Discuss the roadmap for real-time communication intelligence.

## Project Links

- [GitHub repository](https://github.com/karthikkb0580-cmd/TONE_NUERON)
- [Backend deployment](https://tone-nueron.onrender.com)
- [Health endpoint](https://tone-nueron.onrender.com/health)
- [Readiness endpoint](https://tone-nueron.onrender.com/ready)

Live deployment availability and current ML readiness should be checked before the demonstration.

## Roadmap

- Complete security policy integration and validation.
- Integrate and evaluate pretrained tone and contextual NLP models.
- Develop uncertainty-aware risk assessment and rewrite recommendations.
- Build consent-based adaptive communication memory.
- Integrate Gmail send-time assistance.
- Develop desktop mascot, coaching dashboard and meeting assistance.
- Evaluate accuracy, fairness, latency, privacy and usability with real-world data.

## Current Limitations

The prototype is not yet a production-ready communication assistant. Model accuracy, cultural fairness, real-time meeting support and full client integration have not been established. Recommendations are intended to assist human judgment, not replace it.

## Vision

To make professional communication more empathetic, context-aware and accessible across cultural boundaries while preserving individual autonomy and privacy.

---

**Tone Neuron | Prototype Edition**

