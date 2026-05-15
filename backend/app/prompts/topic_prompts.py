"""
Prompt templates for Module 2 — Topic Engine.

These prompts instruct Gemini to generate emotionally strong,
channel-relevant video topic ideas.
"""


def trending_topics_prompt(
    channel_name: str,
    niche: str,
    categories: list[str],
    emotion_tones: list[str],
    hook_styles: list[str],
    trending_keywords: list[str],
    count: int = 8,
) -> str:
    """Build a prompt for generating topics from trending keywords."""
    return f"""You are a content strategist for a YouTube Shorts channel.

CHANNEL PROFILE:
- Name: {channel_name}
- Niche: {niche}
- Categories: {', '.join(categories)}
- Available emotion tones: {', '.join(emotion_tones)}
- Hook formulas the creator uses: {', '.join(hook_styles)}

CURRENT TRENDING TOPICS/KEYWORDS:
{chr(10).join(f'- {kw}' for kw in trending_keywords)}

TASK:
From the trending topics above, generate exactly {count} video topic ideas that fit this channel.
Each topic should be a SPECIFIC story, person, event, or angle — not a generic category.

For each topic, provide:
1. "title" — A compelling, specific topic title (e.g., "Ben Johnson — The Man Who Stole Olympic Gold")
2. "hook_preview" — One punchy opening line using one of the creator's hook formulas
3. "emotional_category" — The dominant emotion: must be one of [{', '.join(emotion_tones)}]
4. "channel_fit" — One sentence explaining why this fits the channel
5. "audience_recognition" — "High", "Medium", or "Low" based on how well-known the topic is

Return a JSON object with key "topics" containing an array of {count} topic objects.
Do NOT include any markdown formatting or code blocks — return raw JSON only."""


def specific_topics_prompt(
    channel_name: str,
    niche: str,
    categories: list[str],
    emotion_tones: list[str],
    hook_styles: list[str],
    seed: str,
    count: int = 8,
) -> str:
    """Build a prompt for expanding a user-supplied seed into topic angles."""
    return f"""You are a content strategist for a YouTube Shorts channel.

CHANNEL PROFILE:
- Name: {channel_name}
- Niche: {niche}
- Categories: {', '.join(categories)}
- Available emotion tones: {', '.join(emotion_tones)}
- Hook formulas the creator uses: {', '.join(hook_styles)}

USER SEED: "{seed}"

TASK:
Take the seed topic/keyword above and expand it into exactly {count} DIFFERENT video topic angles.
Each angle should explore a unique aspect, story, or perspective of the seed.
Make topics SPECIFIC — include names, dates, events, not vague categories.

For each topic, provide:
1. "title" — A compelling, specific topic title
2. "hook_preview" — One punchy opening line using one of the creator's hook formulas
3. "emotional_category" — The dominant emotion: must be one of [{', '.join(emotion_tones)}]
4. "channel_fit" — One sentence explaining why this fits the channel
5. "audience_recognition" — "High", "Medium", or "Low" based on how well-known the topic is

Return a JSON object with key "topics" containing an array of {count} topic objects.
Do NOT include any markdown formatting or code blocks — return raw JSON only."""
