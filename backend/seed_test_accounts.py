"""
Seed test creator + brand accounts into MySQL (viewpay_africa).
Run from the backend/ directory:  python3 seed_test_accounts.py

Reads credentials from environment variables — never hardcode them here.
Set these in your shell before running:

    export TEST_CREATOR_EMAIL="creator@yourdomain.com"
    export TEST_CREATOR_PASSWORD="strong-password"
    export TEST_BRAND_EMAIL="brand@yourdomain.com"
    export TEST_BRAND_PASSWORD="strong-password"
"""
import os, sys, json
from datetime import datetime, timezone

import bcrypt
import aiomysql
import asyncio
from dotenv import load_dotenv

load_dotenv()

MYSQL_HOST     = os.getenv("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT     = int(os.getenv("MYSQL_PORT", "8889"))
MYSQL_USER     = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "root")
MYSQL_DB       = os.getenv("MYSQL_DB", "viewpay_africa")

def _hash(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt(12)).decode()

def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


async def seed():
    creator_email = os.getenv("TEST_CREATOR_EMAIL", "")
    creator_pw    = os.getenv("TEST_CREATOR_PASSWORD", "")
    brand_email   = os.getenv("TEST_BRAND_EMAIL", "")
    brand_pw      = os.getenv("TEST_BRAND_PASSWORD", "")

    missing = []
    if not creator_email or not creator_pw: missing.append("TEST_CREATOR_EMAIL / TEST_CREATOR_PASSWORD")
    if not brand_email   or not brand_pw:   missing.append("TEST_BRAND_EMAIL / TEST_BRAND_PASSWORD")
    if missing:
        sys.exit("Missing env vars:\n  " + "\n  ".join(missing))

    conn = await aiomysql.connect(
        host=MYSQL_HOST, port=MYSQL_PORT,
        user=MYSQL_USER, password=MYSQL_PASSWORD,
        db=MYSQL_DB, charset="utf8mb4",
        cursorclass=aiomysql.DictCursor,
    )
    print(f"Connected to MySQL {MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}")

    async with conn.cursor() as cur:
        # ── Creator ───────────────────────────────────────────────────────────
        await cur.execute("SELECT id FROM creators WHERE email = %s LIMIT 1", (creator_email.lower(),))
        if await cur.fetchone():
            print(f"  Skipped   Creator  {creator_email}  (already exists)")
        else:
            analytics = json.dumps({
                "tiktok":    {"followers": 0, "videos": 0,  "manual": True},
                "instagram": {"followers": 0, "manual": True},
                "twitter":   {"followers": 0, "tweets": 0,  "manual": True},
            })
            await cur.execute(
                """INSERT INTO creators
                   (firstName, lastName, firstName_lower, lastName_lower,
                    email, phone, dob, state, verifMethod,
                    bankName, accountNumber, niche,
                    social_analytics, password_hash, status, createdAt)
                   VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """,
                ("Test", "Creator", "test", "creator",
                 creator_email.lower(), "00000000000",
                 "1990-01-01", "Lagos", "nin",
                 "Guaranty Trust Bank (GTBank)", "0000000000", "Comedy & Skits",
                 analytics, _hash(creator_pw), "approved", _now())
            )
            await conn.commit()
            print(f"  Inserted  Creator  {creator_email}")

        # ── Brand ─────────────────────────────────────────────────────────────
        await cur.execute("SELECT id FROM brands WHERE contactEmail = %s LIMIT 1", (brand_email.lower(),))
        if await cur.fetchone():
            print(f"  Skipped   Brand    {brand_email}  (already exists)")
        else:
            await cur.execute(
                """INSERT INTO brands
                   (brandName, industry, rcNumber, tin, address, companySize,
                    contactName, contactEmail, contactPhone, contactRole,
                    idType, password_hash, status, createdAt)
                   VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """,
                ("Test Brand", "Other", "RC 0000000", "00000000000",
                 "Lagos, Nigeria", "1–10 employees",
                 "Test Contact", brand_email.lower(), "00000000000", "Marketing",
                 "National Identity Number (NIN)", _hash(brand_pw), "approved", _now())
            )
            await conn.commit()
            print(f"  Inserted  Brand    {brand_email}")

    conn.close()
    print("\nDone. Log in at http://localhost:3006")


if __name__ == "__main__":
    asyncio.run(seed())
