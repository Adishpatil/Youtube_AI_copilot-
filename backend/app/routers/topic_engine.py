"""
Topic Engine router — API endpoints for Module 2.
"""
from fastapi import APIRouter, Depends, HTTPException
import aiosqlite

from app.dependencies import get_db
from app.models.topic import (
    TopicTrendingRequest,
    TopicSpecificRequest,
    TopicGenerateResponse,
    TopicSelectRequest,
)
from app.services import topic_service

router = APIRouter(prefix="/api/topics", tags=["Topic Engine"])


@router.post("/trending", response_model=TopicGenerateResponse)
async def generate_trending_topics(
    data: TopicTrendingRequest,
    db: aiosqlite.Connection = Depends(get_db),
):
    """
    Generate topic ideas from Google Trends data.
    Fetches current trending keywords, filters them through the
    channel config, and produces emotionally strong topic ideas.
    """
    try:
        return await topic_service.generate_trending_topics(
            db=db,
            config_id=data.channel_config_id,
            region=data.region,
            count=data.count,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.post("/specific", response_model=TopicGenerateResponse)
async def generate_specific_topics(
    data: TopicSpecificRequest,
    db: aiosqlite.Connection = Depends(get_db),
):
    """
    Generate topic angles from a user-supplied seed keyword.
    Expands the seed into multiple unique angles that fit the channel.
    """
    try:
        return await topic_service.generate_specific_topics(
            db=db,
            config_id=data.channel_config_id,
            seed=data.seed,
            count=data.count,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.post("/select")
async def select_topic(
    data: TopicSelectRequest,
    db: aiosqlite.Connection = Depends(get_db),
):
    """
    Lock a chosen topic and create/update a project with it.
    This is the user checkpoint — nothing moves to Module 3
    without the user confirming their topic choice here.
    """
    try:
        result = await topic_service.select_topic(
            db=db,
            config_id=data.channel_config_id,
            topic=data.topic,
            project_id=data.project_id,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
