"""Isolated Demo Authentication Router."""
from __future__ import annotations

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

from ..config import DEMO_MODE, DEMO_PASSWORD, DEMO_TOKEN, DEMO_USER

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


class DemoLoginRequest(BaseModel):
    email: str = DEMO_USER["email"]
    password: str = DEMO_PASSWORD


@router.post("/demo-login")
def demo_login(payload: DemoLoginRequest) -> dict:
    if not DEMO_MODE:
        raise HTTPException(status_code=403, detail="Demo login is disabled when DEMO_MODE=false.")
    if payload.email.strip().lower() != DEMO_USER["email"].lower() or payload.password != DEMO_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid demo credentials.")
    return {
        "access_token": DEMO_TOKEN,
        "token_type": "bearer",
        "demo_mode": True,
        "user": DEMO_USER,
    }


@router.get("/me")
def get_demo_user(authorization: str | None = Header(default=None)) -> dict:
    if not DEMO_MODE:
        raise HTTPException(status_code=403, detail="Production auth required.")
    if authorization and authorization != f"Bearer {DEMO_TOKEN}":
        raise HTTPException(status_code=401, detail="Invalid demo token.")
    return {"demo_mode": True, "user": DEMO_USER}


@router.post("/logout")
def demo_logout() -> dict:
    return {"logged_out": True, "demo_mode": True}
