"""
Channel Config service — handles CRUD operations for channel configurations.
"""
import json
import uuid
from datetime import datetime
from typing import Optional
import aiosqlite

from app.models.channel import (
    ChannelConfig,
    ChannelConfigCreate,
    ChannelConfigResponse,
    ChannelConfigUpdate,
)


async def create_config(db: aiosqlite.Connection, data: ChannelConfigCreate) -> ChannelConfigResponse:
    """Create a new channel configuration."""
    config_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    config_json = data.config.model_dump_json()

    await db.execute(
        """
        INSERT INTO channel_configs (id, name, config_data, is_active, created_at, updated_at)
        VALUES (?, ?, ?, 1, ?, ?)
        """,
        (config_id, data.name, config_json, now, now),
    )
    await db.commit()

    return ChannelConfigResponse(
        id=config_id,
        name=data.name,
        config=data.config,
        is_active=True,
        created_at=now,
        updated_at=now,
    )


async def get_config(db: aiosqlite.Connection, config_id: str) -> Optional[ChannelConfigResponse]:
    """Get a channel configuration by ID."""
    cursor = await db.execute(
        "SELECT * FROM channel_configs WHERE id = ?", (config_id,)
    )
    row = await cursor.fetchone()
    if not row:
        return None

    config_data = json.loads(row["config_data"])
    return ChannelConfigResponse(
        id=row["id"],
        name=row["name"],
        config=ChannelConfig(**config_data),
        is_active=bool(row["is_active"]),
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


async def get_all_configs(db: aiosqlite.Connection) -> list[ChannelConfigResponse]:
    """Get all channel configurations."""
    cursor = await db.execute(
        "SELECT * FROM channel_configs ORDER BY updated_at DESC"
    )
    rows = await cursor.fetchall()

    configs = []
    for row in rows:
        config_data = json.loads(row["config_data"])
        configs.append(
            ChannelConfigResponse(
                id=row["id"],
                name=row["name"],
                config=ChannelConfig(**config_data),
                is_active=bool(row["is_active"]),
                created_at=row["created_at"],
                updated_at=row["updated_at"],
            )
        )
    return configs


async def update_config(
    db: aiosqlite.Connection, config_id: str, data: ChannelConfigUpdate
) -> Optional[ChannelConfigResponse]:
    """Update an existing channel configuration."""
    existing = await get_config(db, config_id)
    if not existing:
        return None

    now = datetime.utcnow().isoformat()
    name = data.name if data.name else existing.name
    config = data.config if data.config else existing.config
    config_json = config.model_dump_json()

    await db.execute(
        """
        UPDATE channel_configs
        SET name = ?, config_data = ?, updated_at = ?
        WHERE id = ?
        """,
        (name, config_json, now, config_id),
    )
    await db.commit()

    return ChannelConfigResponse(
        id=config_id,
        name=name,
        config=config,
        is_active=existing.is_active,
        created_at=existing.created_at,
        updated_at=now,
    )


async def delete_config(db: aiosqlite.Connection, config_id: str) -> bool:
    """Delete a channel configuration."""
    cursor = await db.execute(
        "DELETE FROM channel_configs WHERE id = ?", (config_id,)
    )
    await db.commit()
    return cursor.rowcount > 0


async def set_active_config(db: aiosqlite.Connection, config_id: str) -> Optional[ChannelConfigResponse]:
    """Set a config as active (deactivates all others)."""
    now = datetime.utcnow().isoformat()

    # Deactivate all
    await db.execute("UPDATE channel_configs SET is_active = 0")

    # Activate selected
    await db.execute(
        "UPDATE channel_configs SET is_active = 1, updated_at = ? WHERE id = ?",
        (now, config_id),
    )
    await db.commit()

    return await get_config(db, config_id)
