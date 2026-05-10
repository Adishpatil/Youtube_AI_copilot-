"""
Pydantic models for Projects — one project = one video pipeline run.
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ProjectCreate(BaseModel):
    """Request model for creating a new project."""
    name: str = Field(..., description="Project name (e.g., 'Ben Johnson - Stolen Gold')")
    channel_config_id: str = Field(..., description="Which channel config to use")


class ProjectResponse(BaseModel):
    """Response model for a project."""
    id: str
    name: str
    status: str
    channel_config_id: Optional[str] = None
    topic_data: Optional[dict] = None
    research_data: Optional[dict] = None
    script_data: Optional[dict] = None
    caption_data: Optional[dict] = None
    publishing_data: Optional[dict] = None
    asset_data: Optional[dict] = None
    created_at: str
    updated_at: str


class FeedbackSubmission(BaseModel):
    """Per-module feedback from the creator after pipeline completion."""
    project_id: str
    emotion_tone: Optional[str] = None
    hook_formula_used: Optional[str] = None
    pacing_style: Optional[str] = None
    script_variant_chosen: Optional[int] = None
    script_edit_distance: Optional[float] = None
    word_count_final: Optional[int] = None
    regeneration_counts: Optional[dict] = None
    module_ratings: Optional[dict] = None
    feedback_notes: Optional[dict] = None


class PerformanceLog(BaseModel):
    """Manual video performance entry for the Learning Engine."""
    project_id: str
    youtube_url: Optional[str] = None
    views_24h: Optional[int] = None
    views_7d: Optional[int] = None
    watch_time_avg: Optional[float] = None
    comments_count: Optional[int] = None
    what_worked: Optional[str] = None
    what_to_change: Optional[str] = None
