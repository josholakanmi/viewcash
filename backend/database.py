from __future__ import annotations
import os
import aiomysql
from dotenv import load_dotenv

load_dotenv()

MYSQL_HOST     = os.getenv("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT     = int(os.getenv("MYSQL_PORT", "8889"))
MYSQL_USER     = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "root")
MYSQL_DB       = os.getenv("MYSQL_DB", "viewpay_africa")

_pool: aiomysql.Pool | None = None


async def get_pool() -> aiomysql.Pool:
    global _pool
    if _pool is None:
        _pool = await aiomysql.create_pool(
            host=MYSQL_HOST,
            port=MYSQL_PORT,
            user=MYSQL_USER,
            password=MYSQL_PASSWORD,
            db=MYSQL_DB,
            autocommit=True,
            charset="utf8mb4",
            cursorclass=aiomysql.DictCursor,
        )
    return _pool


async def init_indexes() -> None:
    """Verify MySQL connection and tables exist on startup."""
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("SELECT COUNT(*) as n FROM creators")
            await cur.execute("SELECT COUNT(*) as n FROM brands")
            await cur.execute("SELECT COUNT(*) as n FROM admins")
    print(f"[DB] MySQL connected — {MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}")
