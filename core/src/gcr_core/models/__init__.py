"""Shared Pydantic models used across GCR services.

Import domain-specific model groups from their respective submodules.
This __init__ re-exports the most commonly used base types for convenience.
"""

from __future__ import annotations

from gcr_core.models.base import BaseModel

__all__ = ["BaseModel"]
