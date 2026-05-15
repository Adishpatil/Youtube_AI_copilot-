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
    # OneDrive-safe journal mode
    await db.execute("PRAGMA journal_mode=DELETE")
    await db.execute("PRAGMA synchronous=FULL")
    try:
        yield db
    finally:
        await db.close()
