"""
Seed admin accounts into MySQL (viewpay_africa.admins).
Run from the backend/ directory:  python3 seed_admin_accounts.py

Reads credentials from environment variables — never hardcode them here.
Set these in your shell before running:

    export ADMIN_EMAIL_1="you@yourdomain.com"
    export ADMIN_PASSWORD_1="your-strong-password"
    # (repeat for _2 through _5 if needed, or edit ADMINS list below)
"""
import os, sys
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

# ── Permission sets ───────────────────────────────────────────────────────────
import json

ALL_PERMISSIONS = [
    "overview",
    "creators", "creators.approve", "creators.suspend", "creators.export",
    "brands",   "brands.approve",   "brands.suspend",
    "campaigns","campaigns.approve","campaigns.pause",
    "fraud",    "fraud.confirm",
    "payouts",  "payouts.process",
    "billing",  "billing.refund",  "billing.credit",
    "disputes", "disputes.resolve",
    "compliance","compliance.ndpa",
    "settings", "settings.config", "settings.admins",
    "notifications",
]

ROLE_TEMPLATES = {
    "Super Admin": ALL_PERMISSIONS,
    "Operations": [
        "overview",
        "creators","creators.approve","creators.suspend","creators.export",
        "brands","brands.approve","brands.suspend",
        "campaigns","campaigns.approve","campaigns.pause",
        "fraud","payouts","notifications",
    ],
    "Finance": [
        "overview",
        "billing","billing.refund","billing.credit",
        "payouts","payouts.process",
        "disputes","disputes.resolve",
        "notifications",
    ],
    "Fraud Analyst": [
        "overview",
        "fraud","fraud.confirm",
        "creators","creators.suspend",
        "campaigns",
    ],
    "Compliance Officer": [
        "overview",
        "compliance","compliance.ndpa",
        "creators","notifications",
    ],
}

# ── Admin definitions — credentials come from env vars only ──────────────────
# To add a new admin, set the env vars and add an entry here.
ADMINS = [
    {
        "id":    "adm1",
        "name":  os.getenv("ADMIN_NAME_1", "Super Admin"),
        "email": os.getenv("ADMIN_EMAIL_1", ""),
        "password": os.getenv("ADMIN_PASSWORD_1", ""),
        "role":  "Super Admin",
    },
    {
        "id":    "adm2",
        "name":  os.getenv("ADMIN_NAME_2", "Operations Manager"),
        "email": os.getenv("ADMIN_EMAIL_2", ""),
        "password": os.getenv("ADMIN_PASSWORD_2", ""),
        "role":  "Operations",
    },
    {
        "id":    "adm3",
        "name":  os.getenv("ADMIN_NAME_3", "Finance Officer"),
        "email": os.getenv("ADMIN_EMAIL_3", ""),
        "password": os.getenv("ADMIN_PASSWORD_3", ""),
        "role":  "Finance",
    },
    {
        "id":    "adm4",
        "name":  os.getenv("ADMIN_NAME_4", "Fraud Analyst"),
        "email": os.getenv("ADMIN_EMAIL_4", ""),
        "password": os.getenv("ADMIN_PASSWORD_4", ""),
        "role":  "Fraud Analyst",
    },
    {
        "id":    "adm5",
        "name":  os.getenv("ADMIN_NAME_5", "Compliance Lead"),
        "email": os.getenv("ADMIN_EMAIL_5", ""),
        "password": os.getenv("ADMIN_PASSWORD_5", ""),
        "role":  "Compliance Officer",
    },
]


async def seed():
    errors = [a["id"] for a in ADMINS if not a["email"] or not a["password"]]
    if errors:
        sys.exit(
            f"Missing credentials for: {', '.join(errors)}\n"
            "Set ADMIN_EMAIL_n and ADMIN_PASSWORD_n environment variables before running."
        )

    conn = await aiomysql.connect(
        host=MYSQL_HOST, port=MYSQL_PORT,
        user=MYSQL_USER, password=MYSQL_PASSWORD,
        db=MYSQL_DB, charset="utf8mb4",
        cursorclass=aiomysql.DictCursor,
    )
    print(f"Connected to MySQL {MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}")

    inserted = skipped = 0

    async with conn.cursor() as cur:
        for admin in ADMINS:
            doc = {
                "adminId":       admin["id"],
                "name":          admin["name"],
                "email":         admin["email"].lower(),
                "password_hash": _hash(admin["password"]),
                "role":          admin["role"],
                "permissions":   json.dumps(ROLE_TEMPLATES[admin["role"]]),
                "status":        "active",
                "createdAt":     datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S"),
                "createdBy":     None if admin["id"] == "adm1" else os.getenv("ADMIN_EMAIL_1", ""),
            }

            await cur.execute("SELECT id FROM admins WHERE email = %s LIMIT 1", (doc["email"],))
            existing = await cur.fetchone()

            if existing:
                print(f"  Skipped   {admin['role']:<22} {admin['email']}  (already exists)")
                skipped += 1
            else:
                await cur.execute(
                    """INSERT INTO admins
                       (adminId, name, email, password_hash, role, permissions, status, createdAt, createdBy)
                       VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    """,
                    (doc["adminId"], doc["name"], doc["email"], doc["password_hash"],
                     doc["role"], doc["permissions"], doc["status"], doc["createdAt"], doc["createdBy"])
                )
                await conn.commit()
                print(f"  Inserted  {admin['role']:<22} {admin['email']}")
                inserted += 1

    conn.close()
    print(f"\nDone — {inserted} inserted, {skipped} skipped.")
    print("Admin login: http://localhost:3006/admin/login")


if __name__ == "__main__":
    asyncio.run(seed())
