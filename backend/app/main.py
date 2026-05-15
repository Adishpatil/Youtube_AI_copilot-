"""
StoryPilot AI — FastAPI Backend Entry Point

This is the main application file that sets up the FastAPI server,
initializes the database, and registers all module routers.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import init_db
from app.services.gemini_service import init_gemini

# Import routers
from app.routers.channel_config import router as config_router
from app.routers.topic_engine import router as topic_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown logic."""
    # Startup
    print(f"[START] Starting {settings.APP_TITLE} v{settings.APP_VERSION}")
    settings.ensure_directories()
    await init_db()
    init_gemini()
    print("[OK] All systems ready")
    yield
    # Shutdown
    print("[STOP] Shutting down StoryPilot AI")


app = FastAPI(
    title=settings.APP_TITLE,
    version=settings.APP_VERSION,
    description="AI-powered content co-pilot for short-form cinematic storytelling",
    lifespan=lifespan,
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Register Module Routers ───────────────────────────────────────────
app.include_router(config_router)
app.include_router(topic_router)

# Future module routers will be added here:
# app.include_router(backstory_router)
# app.include_router(script_router)
# app.include_router(caption_router)
# app.include_router(asset_router)
# app.include_router(assembler_router)
# app.include_router(publishing_router)
# app.include_router(learning_router)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "app": settings.APP_TITLE,
        "version": settings.APP_VERSION,
        "status": "running",
        "modules": {
            "M1_channel_config": "✅ active",
            "M2_topic_engine": "✅ active",
            "M3_backstory_research": "🔜 coming",
            "M4_script_generator": "🔜 coming",
            "M5_asset_finder": "🔜 coming",
            "M6_caption_generator": "🔜 coming",
            "M7_assembler": "🔜 coming",
            "M8_publishing_pack": "🔜 coming",
            "M9_voiceover": "⏸️ manual",
            "M10_learning_engine": "🔜 coming",
        },
    }


@app.get("/api/health")
async def health():
    """API health check."""
    return {"status": "healthy"}
