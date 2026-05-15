"""
SQLite database setup for the Learning Engine and project storage.
Uses aiosqlite for async operations.
"""
import aiosqlite
import json
from pathlib import Path
from datetime import datetime
from app.config import settings


DATABASE_PATH = settings.DATABASE_PATH


async def get_db():
    """Get an async database connection."""
    db = await aiosqlite.connect(str(DATABASE_PATH))
    db.row_factory = aiosqlite.Row
    try:
        yield db
    finally:
        await db.close()


async def init_db():
    """Initialize database tables on startup."""
    settings.ensure_directories()

    db_path = str(DATABASE_PATH)
    print(f"[DB] Database path: {db_path}")

    async with aiosqlite.connect(db_path) as db:
        # Use DELETE journal mode — safe for OneDrive / cloud sync folders
        await db.execute("PRAGMA journal_mode=DELETE")
        await db.execute("PRAGMA synchronous=FULL")
        # Projects table — one row per video pipeline run
        await db.execute("""
            CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                status TEXT DEFAULT 'in_progress',
                channel_config_id TEXT,
                topic_data TEXT,
                research_data TEXT,
                script_data TEXT,
                caption_data TEXT,
                publishing_data TEXT,
                asset_data TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now'))
            )
        """)

        # Learning Engine — pipeline run logs
        await db.execute("""
            CREATE TABLE IF NOT EXISTS pipeline_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                emotion_tone TEXT,
                hook_formula_used TEXT,
                pacing_style TEXT,
                script_variant_chosen INTEGER,
                script_edit_distance REAL,
                word_count_final INTEGER,
                regeneration_counts TEXT,
                module_ratings TEXT,
                feedback_notes TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (project_id) REFERENCES projects(id)
            )
        """)

        # Performance logs — manual video performance entries
        await db.execute("""
            CREATE TABLE IF NOT EXISTS performance_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                youtube_url TEXT,
                views_24h INTEGER,
                views_7d INTEGER,
                watch_time_avg REAL,
                comments_count INTEGER,
                what_worked TEXT,
                what_to_change TEXT,
                logged_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (project_id) REFERENCES projects(id)
            )
        """)

        # Channel configs table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS channel_configs (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                config_data TEXT NOT NULL,
                is_active INTEGER DEFAULT 1,
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now'))
            )
        """)

        await db.commit()
        print("[OK] Database initialized successfully")
