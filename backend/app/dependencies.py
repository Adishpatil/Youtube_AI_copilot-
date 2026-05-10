"""
Shared FastAPI dependencies injected into route handlers.
"""
import aiosqlite
from app.config import settings
from app.database import DATABASE_PATH


async def get_db():
    """Yield an async SQLite connection for route handlers."""
    db = await aiosqlite.connect(str(DATABASE_PATH))
    db.row_factory = aiosqlite.Row
    try:
        yield db
    finally:
        await db.close()
