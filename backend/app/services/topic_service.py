"""
Topic Engine service — Module 2 business logic.

Handles both trending and specific topic generation modes,
integrating Google Trends (pytrends) and Gemini LLM.
"""
import json
import uuid
from datetime import datetime
from typing import Optional
import aiosqlite

from app.models.channel import ChannelConfig
from app.models.topic import TopicIdea, TopicGenerateResponse
from app.services import gemini_service
from app.prompts.topic_prompts import trending_topics_prompt, specific_topics_prompt


async def _get_channel_config(db: aiosqlite.Connection, config_id: str) -> ChannelConfig:
    """Fetch and parse a channel config by ID."""
    cursor = await db.execute(
        "SELECT config_data FROM channel_configs WHERE id = ?", (config_id,)
    )
    row = await cursor.fetchone()
    if not row:
        raise ValueError(f"Channel config '{config_id}' not found")
    return ChannelConfig(**json.loads(row["config_data"]))


def _fetch_trending_keywords(region: str = "IN") -> list[str]:
    """
    Fetch current trending searches from Google Trends.
    Falls back to curated defaults if pytrends fails (rate-limited, etc).
    """
    try:
        from pytrends.request import TrendReq

        pytrends = TrendReq(hl="en-US", tz=330)
        trending = pytrends.trending_searches(pn=_region_to_pytrends(region))
        keywords = trending[0].tolist()[:20]
        if keywords:
            return keywords
    except Exception as e:
        print(f"[WARN] pytrends failed ({e}), using fallback keywords")

    # Fallback — broad interest keywords that usually yield good stories
    return [
        "unsolved mysteries", "forgotten athletes", "historical betrayals",
        "biggest scandals", "true crime stories", "near death experiences",
        "controversial world records", "fallen celebrities", "war heroes",
        "Olympic scandals", "mysterious disappearances", "heist stories",
    ]


def _region_to_pytrends(code: str) -> str:
    """Convert ISO country code to pytrends pn parameter."""
    mapping = {
        "IN": "india", "US": "united_states", "GB": "united_kingdom",
        "CA": "canada", "AU": "australia",
    }
    return mapping.get(code.upper(), "india")


async def generate_trending_topics(
    db: aiosqlite.Connection,
    config_id: str,
    region: str = "IN",
    count: int = 8,
) -> TopicGenerateResponse:
    """Generate topic ideas from trending data + channel config."""
    config = await _get_channel_config(db, config_id)

    # Step 1: Get trending keywords
    trending_keywords = _fetch_trending_keywords(region)

    # Step 2: Build prompt and call Gemini
    prompt = trending_topics_prompt(
        channel_name=config.channel_name,
        niche=config.niche_description,
        categories=config.content_categories,
        emotion_tones=config.emotion_tones,
        hook_styles=config.hook_style_preferences,
        trending_keywords=trending_keywords,
        count=count,
    )

    raw = await gemini_service.generate_json(
        prompt=prompt,
        system_instruction="You are a viral content strategist. Return valid JSON only.",
        temperature=0.9,
    )

    topics = _parse_topics(raw, count)

    return TopicGenerateResponse(
        mode="trending",
        trends_used=trending_keywords[:10],
        topics=topics,
    )


async def generate_specific_topics(
    db: aiosqlite.Connection,
    config_id: str,
    seed: str,
    count: int = 8,
) -> TopicGenerateResponse:
    """Generate topic angles from a user-supplied seed keyword."""
    config = await _get_channel_config(db, config_id)

    prompt = specific_topics_prompt(
        channel_name=config.channel_name,
        niche=config.niche_description,
        categories=config.content_categories,
        emotion_tones=config.emotion_tones,
        hook_styles=config.hook_style_preferences,
        seed=seed,
        count=count,
    )

    raw = await gemini_service.generate_json(
        prompt=prompt,
        system_instruction="You are a viral content strategist. Return valid JSON only.",
        temperature=0.9,
    )

    topics = _parse_topics(raw, count)

    return TopicGenerateResponse(
        mode="specific",
        seed=seed,
        topics=topics,
    )


async def select_topic(
    db: aiosqlite.Connection,
    config_id: str,
    topic: TopicIdea,
    project_id: Optional[str] = None,
) -> dict:
    """
    Lock a chosen topic and attach it to a project.
    Creates a new project if project_id is None.
    """
    topic_data = topic.model_dump()

    if not project_id:
        # Create a new project
        project_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        await db.execute(
            """
            INSERT INTO projects (id, name, status, channel_config_id, topic_data, created_at, updated_at)
            VALUES (?, ?, 'topic_selected', ?, ?, ?, ?)
            """,
            (project_id, topic.title, config_id, json.dumps(topic_data), now, now),
        )
    else:
        # Update existing project
        now = datetime.utcnow().isoformat()
        await db.execute(
            """
            UPDATE projects SET topic_data = ?, status = 'topic_selected', updated_at = ?
            WHERE id = ?
            """,
            (json.dumps(topic_data), now, project_id),
        )

    await db.commit()
    return {"project_id": project_id, "topic": topic_data}


def _parse_topics(raw: dict, count: int) -> list[TopicIdea]:
    """Parse and validate Gemini's JSON response into TopicIdea list."""
    # Handle various response shapes from Gemini
    topics_raw = raw.get("topics", [])
    if not topics_raw and isinstance(raw, list):
        topics_raw = raw

    topics = []
    for t in topics_raw[:count]:
        try:
            # Normalize audience_recognition
            recognition = t.get("audience_recognition", "Medium")
            if recognition not in ("High", "Medium", "Low"):
                recognition = "Medium"

            topics.append(TopicIdea(
                title=t.get("title", "Untitled Topic"),
                hook_preview=t.get("hook_preview", ""),
                emotional_category=t.get("emotional_category", "dark"),
                channel_fit=t.get("channel_fit", ""),
                audience_recognition=recognition,
            ))
        except Exception as e:
            print(f"[WARN] Skipping malformed topic: {e}")
            continue

    return topics
