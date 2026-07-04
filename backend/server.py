"""ViewPay Africa — FastAPI backend with MySQL (MAMP) + email."""
from __future__ import annotations

import json
import os
import random
import time
from datetime import datetime, timezone
from typing import Any, Dict

import aiomysql
import bcrypt

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database import get_pool, init_indexes
from models import (
    CreatorRegistration, BrandRegistration,
    CheckEmailRequest, CheckPhoneRequest, CheckIdentityRequest,
    VerifyIdentityRequest, CheckBankRequest,
    LoginRequest, GoogleLoginRequest,
    SendVerificationRequest, VerifyCodeRequest,
    SendPhoneOtpRequest, VerifyPhoneOtpRequest,
    StatusUpdateRequest,
)
from email_service import (
    send_creator_welcome, send_brand_welcome, send_verification_code,
    send_creator_activated, send_creator_suspended, send_creator_reinstated,
)
from verification import verify_bvn, verify_nin, hash_id
from oauth_routes import router as oauth_router

load_dotenv()

app = FastAPI(title="ViewPay Africa API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3006", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(oauth_router)


@app.on_event("startup")
async def startup() -> None:
    try:
        await init_indexes()
    except Exception as exc:
        print(f"[WARN] Could not connect to MySQL on startup: {exc}")


# ── Helpers ────────────────────────────────────────────────────────────────────

def _db_error(exc: Exception) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail={"message": f"Database not reachable ({exc.__class__.__name__}): {exc}"},
    )

def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


# ── Health ─────────────────────────────────────────────────────────────────────

@app.get("/")
@app.get("/api/")
async def root() -> dict[str, str]:
    return {"message": "ViewPay Africa API is running", "version": "2.0.0"}


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "viewpay-api", "db": "mysql"}


# ── Email verification codes ───────────────────────────────────────────────────

_VERIFY_CODES: dict[str, dict] = {}   # email → {code, expires_at, attempts}
_CODE_TTL     = 600                   # 10 minutes
_MAX_ATTEMPTS = 5


@app.post("/api/auth/send-verification")
async def send_verification(body: SendVerificationRequest) -> dict[str, Any]:
    email = body.email.lower()
    code  = str(random.randint(100000, 999999))
    # Prune expired entries
    now = time.time()
    _VERIFY_CODES[email] = {"code": code, "expires_at": now + _CODE_TTL, "attempts": 0}
    try:
        send_verification_code(email, code)
    except Exception as exc:
        print(f"[EMAIL WARN] {exc}")
    return {"sent": True, "expires_in": _CODE_TTL}


@app.post("/api/auth/verify-code")
async def verify_code(body: VerifyCodeRequest) -> dict[str, Any]:
    email = body.email.lower()
    entry = _VERIFY_CODES.get(email)
    if not entry:
        raise HTTPException(status_code=400,
            detail={"message": "No verification code found. Please request a new one."})
    if time.time() > entry["expires_at"]:
        _VERIFY_CODES.pop(email, None)
        raise HTTPException(status_code=400,
            detail={"message": "Code has expired. Please request a new one."})
    entry["attempts"] += 1
    if entry["attempts"] > _MAX_ATTEMPTS:
        _VERIFY_CODES.pop(email, None)
        raise HTTPException(status_code=429,
            detail={"message": "Too many attempts. Please request a new code."})
    if entry["code"] != body.code.strip():
        remaining = _MAX_ATTEMPTS - entry["attempts"]
        raise HTTPException(status_code=400,
            detail={"message": f"Incorrect code. {remaining} attempt{'s' if remaining != 1 else ''} remaining."})
    _VERIFY_CODES.pop(email, None)
    return {"valid": True}


# ── Phone verification codes ───────────────────────────────────────────────────

_PHONE_CODES: dict[str, dict] = {}   # phone → {code, expires_at, attempts}


@app.post("/api/auth/send-phone-otp")
async def send_phone_otp(body: SendPhoneOtpRequest) -> dict[str, Any]:
    phone = body.phone.strip()
    code  = str(random.randint(100000, 999999))
    _PHONE_CODES[phone] = {"code": code, "expires_at": time.time() + _CODE_TTL, "attempts": 0}
    if body.email:
        # Dev mode: deliver code via email since SMS not configured
        try:
            send_verification_code(str(body.email), code)
        except Exception as exc:
            print(f"[EMAIL WARN] {exc}")
    else:
        print(f"\n[PHONE OTP — dev]\nPhone: {phone}  Code: {code}\n")
    return {"sent": True, "expires_in": _CODE_TTL}


@app.post("/api/auth/verify-phone-otp")
async def verify_phone_otp(body: VerifyPhoneOtpRequest) -> dict[str, Any]:
    phone = body.phone.strip()
    entry = _PHONE_CODES.get(phone)
    if not entry:
        raise HTTPException(status_code=400,
            detail={"message": "No verification code found. Please request a new one."})
    if time.time() > entry["expires_at"]:
        _PHONE_CODES.pop(phone, None)
        raise HTTPException(status_code=400,
            detail={"message": "Code has expired. Please request a new one."})
    entry["attempts"] += 1
    if entry["attempts"] > _MAX_ATTEMPTS:
        _PHONE_CODES.pop(phone, None)
        raise HTTPException(status_code=429,
            detail={"message": "Too many attempts. Please request a new code."})
    if entry["code"] != body.code.strip():
        remaining = _MAX_ATTEMPTS - entry["attempts"]
        raise HTTPException(status_code=400,
            detail={"message": f"Incorrect code. {remaining} attempt{'s' if remaining != 1 else ''} remaining."})
    _PHONE_CODES.pop(phone, None)
    return {"valid": True}


# ── Duplicate checks ───────────────────────────────────────────────────────────

@app.post("/api/auth/check-email")
async def check_email(body: CheckEmailRequest) -> dict[str, Any]:
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT id FROM creators WHERE email = %s LIMIT 1",
                    (body.email.lower(),)
                )
                row = await cur.fetchone()
        return {"available": row is None}
    except Exception as exc:
        raise _db_error(exc)


@app.post("/api/auth/check-phone")
async def check_phone(body: CheckPhoneRequest) -> dict[str, Any]:
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT id FROM creators WHERE phone = %s LIMIT 1",
                    (body.phone,)
                )
                row = await cur.fetchone()
        return {"available": row is None}
    except Exception as exc:
        raise _db_error(exc)


@app.post("/api/auth/check-identity")
async def check_identity(body: CheckIdentityRequest) -> dict[str, Any]:
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT id FROM creators WHERE firstName_lower = %s AND lastName_lower = %s AND dob = %s LIMIT 1",
                    (body.firstName.strip().lower(), body.lastName.strip().lower(), body.dob)
                )
                row = await cur.fetchone()
        return {"available": row is None}
    except Exception as exc:
        raise _db_error(exc)


# ── Creator registration ───────────────────────────────────────────────────────

@app.post("/api/auth/register/creator", status_code=status.HTTP_201_CREATED)
async def register_creator(body: CreatorRegistration) -> dict[str, Any]:
    doc = body.model_dump()
    doc["email"]           = doc["email"].lower()
    doc["firstName_lower"] = doc["firstName"].strip().lower()
    doc["lastName_lower"]  = doc["lastName"].strip().lower()
    doc["status"]          = "pending"
    doc["createdAt"]       = _now()

    # Hash password for email signups; Google users have no password
    raw_password = doc.pop("password", None)
    auth_method  = doc.pop("auth_method", "email")
    google_picture = doc.pop("google_picture", None)
    if auth_method == "email":
        if not raw_password:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail={"field": "password", "message": "Password is required for email sign-up."})
        password_hash = bcrypt.hashpw(raw_password.encode(), bcrypt.gensalt(12)).decode()
    else:
        password_hash = None

    if doc.get("bvn"):
        doc["bvn_hash"] = hash_id(doc["bvn"])
        doc["bvn"]      = "••••••••" + doc["bvn"][-3:]
    if doc.get("nin"):
        doc["nin_hash"] = hash_id(doc["nin"])
        doc["nin"]      = "•••••••" + doc["nin"][-4:]

    analytics = doc.pop("social_analytics", None)
    analytics_json = json.dumps(analytics) if analytics else None

    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    """INSERT INTO creators
                       (firstName, middleName, lastName, firstName_lower, lastName_lower,
                        email, phone, dob, state, verifMethod,
                        bvn, bvn_hash, nin, nin_hash,
                        bankName, accountNumber, niche,
                        tiktok, instagram, facebook, youtube, twitter,
                        social_analytics, password_hash, auth_method, google_picture,
                        status, createdAt)
                       VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    """,
                    (
                        doc["firstName"], doc.get("middleName"), doc["lastName"],
                        doc["firstName_lower"], doc["lastName_lower"],
                        doc["email"], doc["phone"], doc["dob"], doc["state"], doc.get("verifMethod") or None,
                        doc.get("bvn"), doc.get("bvn_hash"), doc.get("nin"), doc.get("nin_hash"),
                        doc.get("bankName"), doc.get("accountNumber"), doc.get("niche"),
                        doc.get("tiktok"), doc.get("instagram"), doc.get("facebook"),
                        doc.get("youtube"), doc.get("twitter"),
                        analytics_json, password_hash, auth_method, google_picture,
                        doc["status"], doc["createdAt"],
                    )
                )
                new_id = cur.lastrowid
    except aiomysql.IntegrityError as exc:
        detail = str(exc)
        if "email" in detail:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                detail={"field": "email", "message": "An account with this email already exists. Please log in."})
        if "phone" in detail:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                detail={"field": "phone", "message": "An account with this phone number already exists."})
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,
            detail={"message": str(exc)})
    except Exception as exc:
        raise _db_error(exc)

    try:
        send_creator_welcome(body.model_dump())
    except Exception as exc:
        print(f"[EMAIL WARN] {exc}")

    return {
        "success": True,
        "id":      new_id,
        "message": "Application received. Check your email for confirmation.",
    }


# ── Brand registration ─────────────────────────────────────────────────────────

@app.post("/api/auth/register/brand", status_code=status.HTTP_201_CREATED)
async def register_brand(body: BrandRegistration) -> dict[str, Any]:
    doc = body.model_dump()
    doc["contactEmail"] = doc["contactEmail"].lower()
    doc["status"]       = "pending"
    doc["createdAt"]    = _now()

    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    """INSERT INTO brands
                       (brandName, industry, website, socialHandle,
                        rcNumber, tin, address, companySize,
                        contactName, contactEmail, contactPhone, contactRole,
                        idType, status, createdAt)
                       VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    """,
                    (
                        doc["brandName"], doc["industry"], doc.get("website"), doc.get("socialHandle"),
                        doc["rcNumber"], doc["tin"], doc["address"], doc["companySize"],
                        doc["contactName"], doc["contactEmail"], doc["contactPhone"], doc["contactRole"],
                        doc["idType"], doc["status"], doc["createdAt"],
                    )
                )
                new_id = cur.lastrowid
    except aiomysql.IntegrityError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,
            detail={"field": "contactEmail", "message": "An account with this email already exists."})
    except Exception as exc:
        raise _db_error(exc)

    try:
        send_brand_welcome(body.model_dump())
    except Exception as exc:
        print(f"[EMAIL WARN] {exc}")

    return {
        "success": True,
        "id":      new_id,
        "message": "Brand application received. Our team will reach out within 24 hours.",
    }


# ── Identity verification ──────────────────────────────────────────────────────

@app.post("/api/auth/verify-identity")
async def verify_identity_endpoint(body: VerifyIdentityRequest) -> dict[str, Any]:
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                if body.verifMethod == "bvn":
                    if not body.bvn:
                        raise HTTPException(status_code=400,
                            detail={"field": "bvn", "message": "BVN is required"})
                    id_hash = hash_id(body.bvn)
                    await cur.execute("SELECT id FROM creators WHERE bvn_hash = %s LIMIT 1", (id_hash,))
                    if await cur.fetchone():
                        raise HTTPException(status_code=409,
                            detail={"field": "bvn", "message": "This BVN is already linked to an existing ViewPay account."})
                    result = verify_bvn(body.bvn, body.phone)
                else:
                    if not body.nin:
                        raise HTTPException(status_code=400,
                            detail={"field": "nin", "message": "NIN is required"})
                    id_hash = hash_id(body.nin)
                    await cur.execute("SELECT id FROM creators WHERE nin_hash = %s LIMIT 1", (id_hash,))
                    if await cur.fetchone():
                        raise HTTPException(status_code=409,
                            detail={"field": "nin", "message": "This NIN is already linked to an existing ViewPay account."})
                    result = verify_nin(body.nin, body.phone)
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)

    if result.get("verified") is False:
        raise HTTPException(status_code=400,
            detail={"field": body.verifMethod, "message": result.get("message", "Verification failed")})

    return {
        "verified": result.get("verified"),
        "skipped":  result.get("skipped", False),
        "message":  result.get("message", ""),
        "name":     result.get("name", ""),
    }


# ── Login ──────────────────────────────────────────────────────────────────────

_INVALID_CREDS = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail={"message": "Incorrect email or password."},
)


@app.post("/api/auth/login")
async def login(body: LoginRequest) -> dict[str, Any]:
    email = body.email.lower()
    pw    = body.password

    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                # Check creators
                await cur.execute("SELECT * FROM creators WHERE email = %s LIMIT 1", (email,))
                creator = await cur.fetchone()
                if creator:
                    pw_hash = creator.get("password_hash") or ""
                    if not pw_hash or not bcrypt.checkpw(pw.encode(), pw_hash.encode()):
                        raise _INVALID_CREDS
                    analytics = creator.get("social_analytics")
                    if isinstance(analytics, str):
                        analytics = json.loads(analytics)
                    return {
                        "success": True,
                        "type":    "creator",
                        "user": {
                            "firstName":        creator.get("firstName", ""),
                            "lastName":         creator.get("lastName", ""),
                            "email":            creator.get("email", ""),
                            "phone":            creator.get("phone", ""),
                            "niche":            creator.get("niche", ""),
                            "state":            creator.get("state", ""),
                            "bankName":         creator.get("bankName", ""),
                            "status":           creator.get("status", "pending"),
                            "tiktok":           creator.get("tiktok"),
                            "instagram":        creator.get("instagram"),
                            "youtube":          creator.get("youtube"),
                            "twitter":          creator.get("twitter"),
                            "social_analytics": analytics or {},
                        },
                    }

                # Check brands
                await cur.execute("SELECT * FROM brands WHERE contactEmail = %s LIMIT 1", (email,))
                brand = await cur.fetchone()
                if brand:
                    pw_hash = brand.get("password_hash") or ""
                    if not pw_hash or not bcrypt.checkpw(pw.encode(), pw_hash.encode()):
                        raise _INVALID_CREDS
                    return {
                        "success": True,
                        "type":    "brand",
                        "user": {
                            "brandName":   brand.get("brandName", ""),
                            "industry":    brand.get("industry", ""),
                            "email":       brand.get("contactEmail", ""),
                            "contactName": brand.get("contactName", ""),
                            "contactRole": brand.get("contactRole", ""),
                            "companySize": brand.get("companySize", ""),
                            "website":     brand.get("website", ""),
                            "status":      brand.get("status", "pending"),
                        },
                    }

        raise _INVALID_CREDS

    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)


# ── Google login (no password — validates auth_method=google) ─────────────────

@app.post("/api/auth/login/google")
async def google_login(body: GoogleLoginRequest) -> dict[str, Any]:
    email = body.email.lower()
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute("SELECT * FROM creators WHERE email = %s LIMIT 1", (email,))
                creator = await cur.fetchone()
                if creator:
                    if creator.get("auth_method") != "google":
                        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail={"message": "This account uses email & password. Please log in with your password."})
                    analytics = creator.get("social_analytics")
                    if isinstance(analytics, str):
                        analytics = json.loads(analytics)
                    return {
                        "success": True,
                        "type":    "creator",
                        "user": {
                            "firstName":        creator.get("firstName", ""),
                            "lastName":         creator.get("lastName", ""),
                            "email":            creator.get("email", ""),
                            "phone":            creator.get("phone", ""),
                            "niche":            creator.get("niche", ""),
                            "state":            creator.get("state", ""),
                            "bankName":         creator.get("bankName", ""),
                            "status":           creator.get("status", "pending"),
                            "google_picture":   creator.get("google_picture"),
                            "tiktok":           creator.get("tiktok"),
                            "instagram":        creator.get("instagram"),
                            "youtube":          creator.get("youtube"),
                            "twitter":          creator.get("twitter"),
                            "social_analytics": analytics or {},
                        },
                    }
                await cur.execute("SELECT * FROM brands WHERE contactEmail = %s LIMIT 1", (email,))
                brand = await cur.fetchone()
                if brand:
                    if brand.get("auth_method") != "google":
                        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail={"message": "This account uses email & password. Please log in with your password."})
                    return {
                        "success": True,
                        "type":    "brand",
                        "user": {
                            "brandName":   brand.get("brandName", ""),
                            "industry":    brand.get("industry", ""),
                            "email":       brand.get("contactEmail", ""),
                            "contactName": brand.get("contactName", ""),
                            "status":      brand.get("status", "pending"),
                        },
                    }
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
            detail={"message": "No account found for this Google account. Please sign up first."})
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)


# ── Admin login ────────────────────────────────────────────────────────────────

@app.post("/api/auth/admin/login")
async def admin_login(body: LoginRequest) -> dict[str, Any]:
    email = body.email.lower()
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT * FROM admins WHERE email = %s AND status = 'active' LIMIT 1",
                    (email,)
                )
                admin = await cur.fetchone()
                if not admin:
                    raise _INVALID_CREDS
                pw_hash = admin.get("password_hash") or ""
                if not pw_hash or not bcrypt.checkpw(body.password.encode(), pw_hash.encode()):
                    raise _INVALID_CREDS

                await cur.execute(
                    "UPDATE admins SET lastLogin = %s WHERE email = %s",
                    (_now(), email)
                )

                perms = admin.get("permissions")
                if isinstance(perms, str):
                    perms = json.loads(perms)

                return {
                    "success": True,
                    "admin": {
                        "id":          admin.get("adminId"),
                        "name":        admin.get("name"),
                        "email":       admin.get("email"),
                        "role":        admin.get("role"),
                        "permissions": perms or [],
                        "status":      admin.get("status"),
                    },
                }
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)


# ── Admin: bootstrap first Super Admin (only when DB has zero admins) ─────────

from pydantic import BaseModel as _PBM

class AdminBootstrapRequest(_PBM):
    name: str
    email: str
    password: str


@app.post("/api/auth/admin/setup", status_code=status.HTTP_201_CREATED)
async def admin_setup(body: AdminBootstrapRequest) -> dict[str, Any]:
    """Create the first Super Admin. Blocked once any admin exists."""
    import time
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute("SELECT COUNT(*) as n FROM admins")
                row = await cur.fetchone()
                if (row or {}).get("n", 1) > 0:
                    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                        detail={"message": "Setup is locked. An admin account already exists. Use /admin/login."})

                admin_id  = f"adm{int(time.time() * 1000)}"
                new_hash  = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt(12)).decode()
                all_perms = json.dumps(_ALL_PERMISSIONS)

                await cur.execute(
                    """INSERT INTO admins
                       (adminId, name, email, password_hash, role, permissions, status, createdAt)
                       VALUES (%s,%s,%s,%s,'Super Admin',%s,'active',%s)
                    """,
                    (admin_id, body.name, body.email.lower(), new_hash, all_perms, _now())
                )
                new_id = cur.lastrowid
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)

    return {"success": True, "id": new_id, "adminId": admin_id,
            "message": "Super Admin account created. You can now log in."}


@app.get("/api/auth/admin/setup-status")
async def admin_setup_status() -> dict[str, Any]:
    """Returns whether initial setup has been completed."""
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute("SELECT COUNT(*) as n FROM admins")
                row = await cur.fetchone()
                count = (row or {}).get("n", 0)
        return {"setup_complete": count > 0, "admin_count": count}
    except Exception as exc:
        raise _db_error(exc)


# ── Admin: create new admin account ───────────────────────────────────────────

_ALL_PERMISSIONS = [
    "overview",
    "creators","creators.approve","creators.suspend","creators.export",
    "brands","brands.approve","brands.suspend",
    "campaigns","campaigns.approve","campaigns.pause",
    "fraud","fraud.confirm",
    "payouts","payouts.process",
    "billing","billing.refund","billing.credit",
    "disputes","disputes.resolve",
    "compliance","compliance.ndpa",
    "settings","settings.config","settings.admins",
    "notifications",
]

_ROLE_PERMISSIONS: dict[str, list[str]] = {
    "Super Admin": _ALL_PERMISSIONS,
    "Operations": ["overview","creators","creators.approve","creators.suspend","creators.export","brands","brands.approve","brands.suspend","campaigns","campaigns.approve","campaigns.pause","fraud","payouts","notifications"],
    "Finance": ["overview","billing","billing.refund","billing.credit","payouts","payouts.process","disputes","disputes.resolve","notifications"],
    "Fraud Analyst": ["overview","fraud","fraud.confirm","creators","creators.suspend","campaigns"],
    "Compliance Officer": ["overview","compliance","compliance.ndpa","creators","notifications"],
    "Campaign Manager": ["overview","campaigns","campaigns.approve","campaigns.pause","creators","brands"],
}

class AdminCreateRequest(_PBM):
    requester_email: str
    requester_password: str
    name: str
    email: str
    password: str
    role: str
    custom_permissions: list[str] = []


@app.post("/api/auth/admin/register", status_code=status.HTTP_201_CREATED)
async def admin_register(body: AdminCreateRequest) -> dict[str, Any]:
    """Create a new admin. Requester must be an active admin with settings.admins permission."""
    import time

    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                # 1. Authenticate requester
                await cur.execute(
                    "SELECT * FROM admins WHERE email = %s AND status = 'active' LIMIT 1",
                    (body.requester_email.lower(),)
                )
                requester = await cur.fetchone()
                if not requester:
                    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                        detail={"message": "Your account was not found or is inactive."})

                rq_hash = requester.get("password_hash") or ""
                if not rq_hash or not bcrypt.checkpw(body.requester_password.encode(), rq_hash.encode()):
                    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                        detail={"message": "Your password is incorrect."})

                rq_perms = requester.get("permissions")
                if isinstance(rq_perms, str):
                    rq_perms = json.loads(rq_perms)
                if "settings.admins" not in (rq_perms or []):
                    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                        detail={"message": "You do not have permission to create admin accounts."})

                # 2. Check new email is not taken
                await cur.execute(
                    "SELECT id FROM admins WHERE email = %s LIMIT 1",
                    (body.email.lower(),)
                )
                if await cur.fetchone():
                    raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                        detail={"field": "email", "message": "An admin with this email already exists."})

                # 3. Resolve permissions for role
                final_perms = (
                    body.custom_permissions
                    if body.role == "Custom"
                    else _ROLE_PERMISSIONS.get(body.role, [])
                )

                admin_id = f"adm{int(time.time() * 1000)}"
                new_hash = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt(12)).decode()

                await cur.execute(
                    """INSERT INTO admins
                       (adminId, name, email, password_hash, role, permissions, status, createdAt, createdBy)
                       VALUES (%s,%s,%s,%s,%s,%s,'active',%s,%s)
                    """,
                    (admin_id, body.name, body.email.lower(), new_hash,
                     body.role, json.dumps(final_perms), _now(), body.requester_email.lower())
                )
                new_id = cur.lastrowid

    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)

    return {
        "success": True,
        "id":      new_id,
        "adminId": admin_id,
        "message": f"Admin account created for {body.email}.",
    }


# ── Bank account uniqueness check ──────────────────────────────────────────────

@app.post("/api/auth/check-bank-account")
async def check_bank_account(body: CheckBankRequest) -> dict[str, Any]:
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT id FROM creators WHERE bankName = %s AND accountNumber = %s LIMIT 1",
                    (body.bankName, body.accountNumber)
                )
                row = await cur.fetchone()
        return {"available": row is None}
    except Exception as exc:
        raise _db_error(exc)


# ── Admin helper: verify X-Admin-Email header ─────────────────────────────────

async def _require_admin(request: Request) -> dict:
    email = (request.headers.get("X-Admin-Email") or "").lower().strip()
    if not email:
        raise HTTPException(status_code=401, detail={"message": "Admin authentication required."})
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                "SELECT adminId, name, email, role FROM admins WHERE email = %s AND status = 'active' LIMIT 1",
                (email,)
            )
            admin = await cur.fetchone()
    if not admin:
        raise HTTPException(status_code=403, detail={"message": "Not authorized."})
    return admin


# ── Admin: list all creators ──────────────────────────────────────────────────

@app.get("/api/admin/creators")
async def admin_list_creators(request: Request) -> dict[str, Any]:
    await _require_admin(request)
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    """SELECT id, firstName, lastName, email, phone, niche, state, status,
                              bankName, accountNumber, nin_hash, bvn_hash, dob, createdAt,
                              suspend_reason
                       FROM creators ORDER BY createdAt DESC"""
                )
                rows = await cur.fetchall()
        creators = []
        for r in rows:
            first = r.get("firstName") or ""
            last  = r.get("lastName")  or ""
            dob   = r.get("dob")
            age_ok = False
            if dob:
                try:
                    from datetime import date
                    bdate = date.fromisoformat(str(dob))
                    age_ok = (date.today() - bdate).days // 365 >= 15
                except Exception:
                    pass
            joined = r.get("createdAt")
            db_status = r.get("status") or "pending"
            ui_status = "active" if db_status == "approved" else db_status
            creators.append({
                "id":           r.get("id"),
                "name":         f"{first} {last}".strip(),
                "email":        r.get("email") or "",
                "phone":        r.get("phone") or "",
                "niche":        r.get("niche") or "—",
                "state":        r.get("state") or "—",
                "status":       ui_status,
                "bank":         r.get("bankName") or "—",
                "account":      r.get("accountNumber") or "—",
                "nin_hash":     r.get("nin_hash") or r.get("bvn_hash") or "—",
                "age_verified": age_ok,
                "joined":       str(joined)[:10] if joined else "—",
                "campaigns":    0,
                "earnings":     0,
                "socials":      {},
                "suspend_reason": r.get("suspend_reason") or None,
            })
        return {"creators": creators}
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)


# ── Admin: list all brands ────────────────────────────────────────────────────

@app.get("/api/admin/brands")
async def admin_list_brands(request: Request) -> dict[str, Any]:
    await _require_admin(request)
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    """SELECT id, brandName, contactEmail, contactName, industry,
                              rcNumber, tin, status, createdAt, suspend_reason
                       FROM brands ORDER BY createdAt DESC"""
                )
                rows = await cur.fetchall()
        brands = []
        for r in rows:
            joined = r.get("createdAt")
            db_status = r.get("status") or "pending"
            ui_status = "active" if db_status == "approved" else db_status
            brands.append({
                "id":           r.get("id"),
                "name":         r.get("brandName") or "",
                "email":        r.get("contactEmail") or "",
                "contact":      r.get("contactName") or "—",
                "industry":     r.get("industry") or "—",
                "rc":           r.get("rcNumber") or "—",
                "tin":          r.get("tin") or "—",
                "status":       ui_status,
                "joined":       str(joined)[:10] if joined else "—",
                "campaigns":    0,
                "total_spend":  0,
                "suspend_reason": r.get("suspend_reason") or None,
            })
        return {"brands": brands}
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)


# ── Admin: update creator status ──────────────────────────────────────────────

@app.patch("/api/admin/creators/{creator_id}/status")
async def update_creator_status(creator_id: int, body: StatusUpdateRequest, request: Request) -> dict[str, Any]:
    await _require_admin(request)
    db_status = "approved" if body.status == "active" else body.status
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT id, firstName, email, status FROM creators WHERE id = %s LIMIT 1",
                    (creator_id,)
                )
                creator = await cur.fetchone()
                if not creator:
                    raise HTTPException(status_code=404, detail={"message": "Creator not found."})
                prev_status = creator.get("status")
                await cur.execute(
                    "UPDATE creators SET status = %s, suspend_reason = %s WHERE id = %s",
                    (db_status, body.reason or None, creator_id)
                )

        # Send notification email (non-blocking)
        try:
            if body.status == "active":
                if prev_status == "suspended":
                    send_creator_reinstated(creator)
                else:
                    send_creator_activated(creator)
            elif body.status == "suspended":
                send_creator_suspended(creator, body.reason)
        except Exception:
            pass

        return {"success": True, "id": creator_id, "status": body.status}
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)


# ── Admin: update brand status ────────────────────────────────────────────────

@app.patch("/api/admin/brands/{brand_id}/status")
async def update_brand_status(brand_id: int, body: StatusUpdateRequest, request: Request) -> dict[str, Any]:
    await _require_admin(request)
    db_status = "approved" if body.status == "active" else body.status
    try:
        pool = await get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute("SELECT id FROM brands WHERE id = %s LIMIT 1", (brand_id,))
                if not await cur.fetchone():
                    raise HTTPException(status_code=404, detail={"message": "Brand not found."})
                await cur.execute(
                    "UPDATE brands SET status = %s, suspend_reason = %s WHERE id = %s",
                    (db_status, body.reason or None, brand_id)
                )
        return {"success": True, "id": brand_id, "status": body.status}
    except HTTPException:
        raise
    except Exception as exc:
        raise _db_error(exc)
