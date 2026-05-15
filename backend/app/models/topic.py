"""
Pydantic models for Module 2 — Topic Engine.
"""
from pydantic import BaseModel, Field
from typing import Optional, Literal


class TopicTrendingRequest(BaseModel):
    """Request to generate topics from trending data."""
    channel_config_id: str = Field(..., description="Active channel config to filter topics against")
    region: str = Field(default="IN", description="Region code for Google Trends (e.g. IN, US, GB)")
    count: int = Field(default=8, ge=3, le=15, description="Number of topic ideas to generate")


class TopicSpecificRequest(BaseModel):
    """Request to expand a user-supplied seed into topic angles."""
    channel_config_id: str = Field(..., description="Active channel config to filter topics against")
    seed: str = Field(..., min_length=2, description="A person, event, or keyword to expand")
    count: int = Field(default=8, ge=3, le=15, description="Number of topic angles to generate")


class TopicIdea(BaseModel):
    """A single generated topic idea."""
    title: str = Field(..., description="Full topic title (e.g. 'Ben Johnson — The Man Who Stole Olympic Gold')")
    hook_preview: str = Field(..., description="One punchy opening line for this topic")
    emotional_category: str = Field(..., description="Dominant emotion: dark / triumphant / mysterious / tragic / shocking")
    channel_fit: str = Field(..., description="One sentence explaining why this fits the channel")
    audience_recognition: Literal["High", "Medium", "Low"] = Field(..., description="Estimated audience familiarity")


class TopicGenerateResponse(BaseModel):
    """Response from the topic generation endpoint."""
    mode: Literal["trending", "specific"]
    seed: Optional[str] = None
    trends_used: Optional[list[str]] = None
    topics: list[TopicIdea]


class TopicSelectRequest(BaseModel):
    """Request to lock a chosen topic and attach it to a project."""
    project_id: Optional[str] = None  # if None, creates a new project
    channel_config_id: str
    topic: TopicIdea
