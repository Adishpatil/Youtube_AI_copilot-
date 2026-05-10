"""
Pydantic models for Channel Configuration (Module 1).
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid


class ChannelConfig(BaseModel):
    """Complete channel configuration model."""

    # Identity
    channel_name: str = Field(..., description="Name of the YouTube channel")
    niche_description: str = Field(..., description="What the channel is about")
    content_categories: list[str] = Field(
        default_factory=list,
        description="Content categories (e.g., athlete scandals, crime, historical figures)"
    )

    # Video Settings
    target_video_length: int = Field(
        default=25,
        description="Target video length in seconds",
        ge=10, le=60
    )
    script_word_count_target: int = Field(
        default=72,
        description="Target word count for scripts",
        ge=30, le=200
    )

    # Creative Style
    hook_style_preferences: list[str] = Field(
        default_factory=lambda: ["contrast", "survival", "reversal", "question", "stat"],
        description="Preferred hook formula types"
    )
    narrator_voice_description: str = Field(
        default="Cold, cinematic, short punchy sentences",
        description="How the narrator sounds"
    )
    emotion_tones: list[str] = Field(
        default_factory=lambda: ["dark", "mysterious", "tragic", "triumphant", "shocking"],
        description="Available emotion tones for scripts"
    )

    # Caption Style
    caption_style_rules: str = Field(
        default="ALL-CAPS, bold emphasis on key words",
        description="How captions should be formatted"
    )

    # Publishing
    upload_frequency: str = Field(
        default="daily",
        description="How often videos are published"
    )

    # Guardrails
    content_guardrails: list[str] = Field(
        default_factory=lambda: [
            "No unverified claims presented as fact",
            "No speculation without labeling it as such",
            "No graphic violence descriptions",
        ],
        description="Things the channel should never do"
    )

    # Region (for trending)
    region: str = Field(
        default="IN",
        description="Country code for trending content (e.g., US, IN, GB)"
    )


class ChannelConfigCreate(BaseModel):
    """Request model for creating a channel config."""
    name: str = Field(..., description="A friendly name for this config (e.g., 'StorycraftX Main')")
    config: ChannelConfig


class ChannelConfigResponse(BaseModel):
    """Response model for channel config."""
    id: str
    name: str
    config: ChannelConfig
    is_active: bool = True
    created_at: str
    updated_at: str


class ChannelConfigUpdate(BaseModel):
    """Request model for updating a channel config."""
    name: Optional[str] = None
    config: Optional[ChannelConfig] = None
