"""
Centralized Gemini API wrapper.
All LLM calls go through this service for consistent error handling,
rate limiting, and learning context injection.
"""
import google.generativeai as genai
import json
from typing import Optional
from app.config import settings


# Will be initialized on startup
_model = None


def init_gemini():
    """Initialize the Gemini client. Called once on app startup."""
    global _model
    if not settings.GEMINI_API_KEY:
        print("[WARN] GEMINI_API_KEY not set - LLM features will be disabled")
        return

    genai.configure(api_key=settings.GEMINI_API_KEY)
    _model = genai.GenerativeModel("gemini-1.5-pro")
    print("[OK] Gemini Pro initialized")


async def generate(
    prompt: str,
    system_instruction: Optional[str] = None,
    json_mode: bool = False,
    temperature: float = 0.8,
    max_tokens: int = 4096,
    learning_context: Optional[str] = None,
) -> str:
    """
    Generate text using Gemini Pro.

    Args:
        prompt: The user prompt
        system_instruction: System-level instructions
        json_mode: If True, request JSON output
        temperature: Creativity level (0.0 = deterministic, 1.0 = creative)
        max_tokens: Maximum output tokens
        learning_context: Past learning data to inject into the prompt

    Returns:
        Generated text string
    """
    if not _model:
        raise RuntimeError("Gemini not initialized. Check your GEMINI_API_KEY.")

    # Inject learning context if available
    full_prompt = ""
    if system_instruction:
        full_prompt += f"[SYSTEM INSTRUCTION]\n{system_instruction}\n\n"
    if learning_context:
        full_prompt += f"[LEARNING FROM PAST VIDEOS]\n{learning_context}\n\n"
    full_prompt += f"[USER REQUEST]\n{prompt}"

    generation_config = genai.types.GenerationConfig(
        temperature=temperature,
        max_output_tokens=max_tokens,
    )

    if json_mode:
        generation_config.response_mime_type = "application/json"

    try:
        response = _model.generate_content(
            full_prompt,
            generation_config=generation_config,
        )
        return response.text
    except Exception as e:
        raise RuntimeError(f"Gemini API error: {str(e)}")


async def generate_json(
    prompt: str,
    system_instruction: Optional[str] = None,
    temperature: float = 0.7,
    learning_context: Optional[str] = None,
) -> dict:
    """
    Generate structured JSON output using Gemini Pro.

    Returns:
        Parsed JSON dictionary
    """
    raw = await generate(
        prompt=prompt,
        system_instruction=system_instruction,
        json_mode=True,
        temperature=temperature,
        learning_context=learning_context,
    )

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        # Fallback: try to extract JSON from the response
        import re
        json_match = re.search(r'\{[\s\S]*\}', raw)
        if json_match:
            return json.loads(json_match.group())
        raise ValueError(f"Could not parse JSON from Gemini response: {raw[:200]}")
