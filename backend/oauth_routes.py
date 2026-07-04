"""Social media OAuth 2.0 — popup-based with window.postMessage to parent."""
from __future__ import annotations
import base64
import hashlib
import json
import os
import secrets
import time
from typing import Optional
from urllib.parse import urlencode

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter
from fastapi.responses import HTMLResponse, RedirectResponse

load_dotenv()

router = APIRouter(prefix="/api/oauth")

REDIRECT_BASE = os.getenv("OAUTH_REDIRECT_BASE", "http://localhost:8000")
FRONTEND_URL  = os.getenv("FRONTEND_URL",          "http://localhost:3000")

INSTAGRAM_APP_ID      = os.getenv("INSTAGRAM_APP_ID",      "")
INSTAGRAM_APP_SECRET  = os.getenv("INSTAGRAM_APP_SECRET",  "")
GOOGLE_CLIENT_ID      = os.getenv("GOOGLE_CLIENT_ID",      "")
GOOGLE_CLIENT_SECRET  = os.getenv("GOOGLE_CLIENT_SECRET",  "")
TWITTER_CLIENT_ID     = os.getenv("TWITTER_CLIENT_ID",     "")
TWITTER_CLIENT_SECRET = os.getenv("TWITTER_CLIENT_SECRET", "")
TIKTOK_CLIENT_KEY     = os.getenv("TIKTOK_CLIENT_KEY",     "")
TIKTOK_CLIENT_SECRET  = os.getenv("TIKTOK_CLIENT_SECRET",  "")

_STATE: dict[str, dict] = {}
_STATE_TTL = 600  # 10 minutes


def _new_state(platform: str, code_verifier: Optional[str] = None) -> str:
    state = secrets.token_urlsafe(32)
    now = time.time()
    _STATE[state] = {"platform": platform, "code_verifier": code_verifier, "ts": now}
    # Prune expired
    expired = [k for k, v in _STATE.items() if now - v["ts"] > _STATE_TTL]
    for k in expired:
        _STATE.pop(k, None)
    return state


def _pop_state(state: str) -> Optional[dict]:
    return _STATE.pop(state, None)


def _pkce() -> tuple[str, str]:
    verifier  = base64.urlsafe_b64encode(secrets.token_bytes(32)).rstrip(b"=").decode()
    challenge = base64.urlsafe_b64encode(
        hashlib.sha256(verifier.encode()).digest()
    ).rstrip(b"=").decode()
    return verifier, challenge


def _msg(data: dict) -> HTMLResponse:
    payload = json.dumps(data)
    html = f"""<!doctype html><html><head><meta charset="utf-8"></head><body>
<script>
(function(){{
  try {{ window.opener && window.opener.postMessage({payload}, '*'); }}
  catch(e) {{}}
  window.close();
}})();
</script>
<p style="font-family:sans-serif;color:#888;text-align:center;margin-top:40px">Connecting — this window will close automatically.</p>
</body></html>"""
    return HTMLResponse(content=html)


def _not_configured(platform: str) -> HTMLResponse:
    return _msg({"platform": platform, "error": f"{platform} OAuth is not configured on this server — enter your handle manually."})


# ── TikTok ────────────────────────────────────────────────────────────────────

@router.get("/tiktok/start")
async def tiktok_start():
    if not TIKTOK_CLIENT_KEY:
        return _not_configured("tiktok")
    state = _new_state("tiktok")
    params = urlencode({
        "client_key":    TIKTOK_CLIENT_KEY,
        "scope":         "user.info.basic",
        "response_type": "code",
        "redirect_uri":  f"{REDIRECT_BASE}/api/oauth/tiktok/callback",
        "state":         state,
    })
    return RedirectResponse(f"https://www.tiktok.com/v2/auth/authorize/?{params}")


@router.get("/tiktok/callback")
async def tiktok_callback(code: str = "", state: str = "", error: str = ""):
    if error or not code:
        return _msg({"platform": "tiktok", "error": error or "Access denied"})
    if not _pop_state(state):
        return _msg({"platform": "tiktok", "error": "Invalid OAuth state — please try again"})
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            tok = await client.post(
                "https://open.tiktokapis.com/v2/oauth/token/",
                data={
                    "client_key":    TIKTOK_CLIENT_KEY,
                    "client_secret": TIKTOK_CLIENT_SECRET,
                    "code":          code,
                    "grant_type":    "authorization_code",
                    "redirect_uri":  f"{REDIRECT_BASE}/api/oauth/tiktok/callback",
                },
                headers={"Content-Type": "application/x-www-form-urlencoded"},
            )
            access_token = tok.json().get("access_token", "")
            if not access_token:
                return _msg({"platform": "tiktok", "error": "Could not obtain access token"})

            info = await client.get(
                "https://open.tiktokapis.com/v2/user/info/",
                params={"fields": "open_id,display_name,username,follower_count,video_count,avatar_url"},
                headers={"Authorization": f"Bearer {access_token}"},
            )
            user = info.json().get("data", {}).get("user", {})
            return _msg({
                "platform":    "tiktok",
                "connected":   True,
                "username":    user.get("username") or user.get("display_name", ""),
                "displayName": user.get("display_name", ""),
                "followers":   user.get("follower_count", 0),
                "videos":      user.get("video_count", 0),
                "avatarUrl":   user.get("avatar_url", ""),
            })
    except Exception as exc:
        return _msg({"platform": "tiktok", "error": str(exc)})


# ── Instagram ─────────────────────────────────────────────────────────────────

@router.get("/instagram/start")
async def instagram_start():
    if not INSTAGRAM_APP_ID:
        return _not_configured("instagram")
    state = _new_state("instagram")
    params = urlencode({
        "app_id":        INSTAGRAM_APP_ID,
        "redirect_uri":  f"{REDIRECT_BASE}/api/oauth/instagram/callback",
        "scope":         "user_profile,user_media",
        "response_type": "code",
        "state":         state,
    })
    return RedirectResponse(f"https://api.instagram.com/oauth/authorize?{params}")


@router.get("/instagram/callback")
async def instagram_callback(code: str = "", state: str = "", error: str = ""):
    if error or not code:
        return _msg({"platform": "instagram", "error": error or "Access denied"})
    if not _pop_state(state):
        return _msg({"platform": "instagram", "error": "Invalid OAuth state — please try again"})
    # Instagram appends '#_' to code
    code = code.split("#")[0]
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            tok = await client.post(
                "https://api.instagram.com/oauth/access_token",
                data={
                    "app_id":       INSTAGRAM_APP_ID,
                    "app_secret":   INSTAGRAM_APP_SECRET,
                    "grant_type":   "authorization_code",
                    "redirect_uri": f"{REDIRECT_BASE}/api/oauth/instagram/callback",
                    "code":         code,
                },
            )
            access_token = tok.json().get("access_token", "")
            if not access_token:
                return _msg({"platform": "instagram", "error": "Could not obtain access token"})

            info = await client.get(
                "https://graph.instagram.com/me",
                params={"fields": "id,username,account_type,media_count", "access_token": access_token},
            )
            user = info.json()
            return _msg({
                "platform":   "instagram",
                "connected":  True,
                "username":   f"@{user.get('username', '')}",
                "mediaCount": user.get("media_count", 0),
            })
    except Exception as exc:
        return _msg({"platform": "instagram", "error": str(exc)})


# ── YouTube / Google ──────────────────────────────────────────────────────────

@router.get("/youtube/start")
async def youtube_start():
    if not GOOGLE_CLIENT_ID:
        return _not_configured("youtube")
    verifier, challenge = _pkce()
    state = _new_state("youtube", code_verifier=verifier)
    params = urlencode({
        "client_id":             GOOGLE_CLIENT_ID,
        "redirect_uri":          f"{REDIRECT_BASE}/api/oauth/youtube/callback",
        "response_type":         "code",
        "scope":                 "https://www.googleapis.com/auth/youtube.readonly",
        "access_type":           "offline",
        "state":                 state,
        "code_challenge":        challenge,
        "code_challenge_method": "S256",
    })
    return RedirectResponse(f"https://accounts.google.com/o/oauth2/v2/auth?{params}")


@router.get("/youtube/callback")
async def youtube_callback(code: str = "", state: str = "", error: str = ""):
    if error or not code:
        return _msg({"platform": "youtube", "error": error or "Access denied"})
    state_data = _pop_state(state)
    if not state_data:
        return _msg({"platform": "youtube", "error": "Invalid OAuth state — please try again"})
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            tok = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "client_id":     GOOGLE_CLIENT_ID,
                    "client_secret": GOOGLE_CLIENT_SECRET,
                    "code":          code,
                    "grant_type":    "authorization_code",
                    "redirect_uri":  f"{REDIRECT_BASE}/api/oauth/youtube/callback",
                    "code_verifier": state_data.get("code_verifier", ""),
                },
            )
            access_token = tok.json().get("access_token", "")
            if not access_token:
                return _msg({"platform": "youtube", "error": "Could not obtain access token"})

            ch_res = await client.get(
                "https://www.googleapis.com/youtube/v3/channels",
                params={"part": "snippet,statistics", "mine": "true"},
                headers={"Authorization": f"Bearer {access_token}"},
            )
            items = ch_res.json().get("items", [])
            if not items:
                return _msg({"platform": "youtube", "error": "No YouTube channel found on this account"})
            ch      = items[0]
            snippet = ch.get("snippet", {})
            stats   = ch.get("statistics", {})
            return _msg({
                "platform":    "youtube",
                "connected":   True,
                "username":    snippet.get("customUrl", "") or snippet.get("title", ""),
                "displayName": snippet.get("title", ""),
                "subscribers": int(stats.get("subscriberCount", 0)),
                "videoCount":  int(stats.get("videoCount", 0)),
                "viewCount":   int(stats.get("viewCount", 0)),
            })
    except Exception as exc:
        return _msg({"platform": "youtube", "error": str(exc)})


# ── Google Sign-In (signup entry — returns email + name via postMessage) ──────

@router.get("/google/start")
async def google_signin_start(type: str = "creator"):
    if not GOOGLE_CLIENT_ID:
        return _not_configured("google")
    verifier, challenge = _pkce()
    state = _new_state("google", code_verifier=verifier)
    # Embed the account type in state so callback knows where to send the user
    _STATE[state]["account_type"] = type
    params = urlencode({
        "client_id":             GOOGLE_CLIENT_ID,
        "redirect_uri":          f"{REDIRECT_BASE}/api/oauth/google/callback",
        "response_type":         "code",
        "scope":                 "openid email profile",
        "access_type":           "offline",
        "state":                 state,
        "code_challenge":        challenge,
        "code_challenge_method": "S256",
        "prompt":                "select_account",
    })
    return RedirectResponse(f"https://accounts.google.com/o/oauth2/v2/auth?{params}")


@router.get("/google/callback")
async def google_signin_callback(code: str = "", state: str = "", error: str = ""):
    if error or not code:
        return _msg({"platform": "google", "error": error or "Access denied"})
    state_data = _pop_state(state)
    if not state_data:
        return _msg({"platform": "google", "error": "Invalid OAuth state — please try again"})
    account_type = state_data.get("account_type", "creator")
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            tok = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "client_id":     GOOGLE_CLIENT_ID,
                    "client_secret": GOOGLE_CLIENT_SECRET,
                    "code":          code,
                    "grant_type":    "authorization_code",
                    "redirect_uri":  f"{REDIRECT_BASE}/api/oauth/google/callback",
                    "code_verifier": state_data.get("code_verifier", ""),
                },
            )
            token_data   = tok.json()
            access_token = token_data.get("access_token", "")
            if not access_token:
                return _msg({"platform": "google", "error": "Could not obtain access token"})

            user_res = await client.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {access_token}"},
            )
            user = user_res.json()
            return _msg({
                "platform":     "google",
                "connected":    True,
                "email":        user.get("email", ""),
                "name":         user.get("name", ""),
                "firstName":    user.get("given_name", ""),
                "lastName":     user.get("family_name", ""),
                "picture":      user.get("picture", ""),
                "accountType":  account_type,
            })
    except Exception as exc:
        return _msg({"platform": "google", "error": str(exc)})


# ── Twitter / X ───────────────────────────────────────────────────────────────

@router.get("/twitter/start")
async def twitter_start():
    if not TWITTER_CLIENT_ID:
        return _not_configured("twitter")
    verifier, challenge = _pkce()
    state = _new_state("twitter", code_verifier=verifier)
    params = urlencode({
        "response_type":         "code",
        "client_id":             TWITTER_CLIENT_ID,
        "redirect_uri":          f"{REDIRECT_BASE}/api/oauth/twitter/callback",
        "scope":                 "tweet.read users.read offline.access",
        "state":                 state,
        "code_challenge":        challenge,
        "code_challenge_method": "S256",
    })
    return RedirectResponse(f"https://twitter.com/i/oauth2/authorize?{params}")


@router.get("/twitter/callback")
async def twitter_callback(code: str = "", state: str = "", error: str = ""):
    if error or not code:
        return _msg({"platform": "twitter", "error": error or "Access denied"})
    state_data = _pop_state(state)
    if not state_data:
        return _msg({"platform": "twitter", "error": "Invalid OAuth state — please try again"})
    try:
        credentials = base64.b64encode(
            f"{TWITTER_CLIENT_ID}:{TWITTER_CLIENT_SECRET}".encode()
        ).decode()
        async with httpx.AsyncClient(timeout=12) as client:
            tok = await client.post(
                "https://api.twitter.com/2/oauth2/token",
                data={
                    "code":          code,
                    "grant_type":    "authorization_code",
                    "redirect_uri":  f"{REDIRECT_BASE}/api/oauth/twitter/callback",
                    "code_verifier": state_data.get("code_verifier", ""),
                },
                headers={
                    "Authorization":  f"Basic {credentials}",
                    "Content-Type":   "application/x-www-form-urlencoded",
                },
            )
            access_token = tok.json().get("access_token", "")
            if not access_token:
                return _msg({"platform": "twitter", "error": "Could not obtain access token"})

            user_res = await client.get(
                "https://api.twitter.com/2/users/me",
                params={"user.fields": "public_metrics,profile_image_url"},
                headers={"Authorization": f"Bearer {access_token}"},
            )
            user    = user_res.json().get("data", {})
            metrics = user.get("public_metrics", {})
            return _msg({
                "platform":    "twitter",
                "connected":   True,
                "username":    f"@{user.get('username', '')}",
                "displayName": user.get("name", ""),
                "followers":   metrics.get("followers_count", 0),
                "tweets":      metrics.get("tweet_count", 0),
            })
    except Exception as exc:
        return _msg({"platform": "twitter", "error": str(exc)})
