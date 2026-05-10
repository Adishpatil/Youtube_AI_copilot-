"""
Channel Config router — API endpoints for Module 1.
"""
from fastapi import APIRouter, Depends, HTTPException
import aiosqlite

from app.dependencies import get_db
from app.models.channel import (
    ChannelConfigCreate,
    ChannelConfigResponse,
    ChannelConfigUpdate,
)
from app.services import channel_service

router = APIRouter(prefix="/api/config", tags=["Channel Config"])


@router.post("/", response_model=ChannelConfigResponse, status_code=201)
async def create_channel_config(
    data: ChannelConfigCreate,
    db: aiosqlite.Connection = Depends(get_db),
):
    """Create a new channel configuration."""
    return await channel_service.create_config(db, data)


@router.get("/", response_model=list[ChannelConfigResponse])
async def list_channel_configs(
    db: aiosqlite.Connection = Depends(get_db),
):
    """List all channel configurations."""
    return await channel_service.get_all_configs(db)


@router.get("/active", response_model=ChannelConfigResponse)
async def get_active_config(
    db: aiosqlite.Connection = Depends(get_db),
):
    """Get the currently active channel configuration."""
    configs = await channel_service.get_all_configs(db)
    active = next((c for c in configs if c.is_active), None)
    if not active:
        raise HTTPException(status_code=404, detail="No active channel config found")
    return active


@router.get("/{config_id}", response_model=ChannelConfigResponse)
async def get_channel_config(
    config_id: str,
    db: aiosqlite.Connection = Depends(get_db),
):
    """Get a specific channel configuration."""
    config = await channel_service.get_config(db, config_id)
    if not config:
        raise HTTPException(status_code=404, detail="Config not found")
    return config


@router.put("/{config_id}", response_model=ChannelConfigResponse)
async def update_channel_config(
    config_id: str,
    data: ChannelConfigUpdate,
    db: aiosqlite.Connection = Depends(get_db),
):
    """Update a channel configuration."""
    config = await channel_service.update_config(db, config_id, data)
    if not config:
        raise HTTPException(status_code=404, detail="Config not found")
    return config


@router.delete("/{config_id}", status_code=204)
async def delete_channel_config(
    config_id: str,
    db: aiosqlite.Connection = Depends(get_db),
):
    """Delete a channel configuration."""
    deleted = await channel_service.delete_config(db, config_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Config not found")


@router.post("/{config_id}/activate", response_model=ChannelConfigResponse)
async def activate_channel_config(
    config_id: str,
    db: aiosqlite.Connection = Depends(get_db),
):
    """Set a channel config as the active one."""
    config = await channel_service.set_active_config(db, config_id)
    if not config:
        raise HTTPException(status_code=404, detail="Config not found")
    return config
