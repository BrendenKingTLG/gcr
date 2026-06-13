"""FastAPI application factory and entry point for the GCR API service.

Run locally with:
    uv run uvicorn gcr_api.main:application --reload --port 8000
"""

from __future__ import annotations

import fastapi
from gcr_core.logging import get_logger

logger = get_logger(__name__)

application = fastapi.FastAPI(
    title="GCR API",
    version="0.1.0",
    description="Primary HTTP API for the GCR platform.",
)


@application.get("/health", tags=["ops"])
async def health_check() -> dict[str, str]:
    """Return a simple liveness response so load balancers can probe the service.

    Returns:
        A dict with a single ``status`` key set to ``"ok"``.
    """
    return {"status": "ok"}
