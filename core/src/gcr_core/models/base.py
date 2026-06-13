"""Base Pydantic model configuration shared by all GCR models.

All domain models should inherit from BaseModel defined here rather than
directly from pydantic.BaseModel, so that project-wide config (e.g.
serialization behavior, validation mode) can be changed in one place.
"""

from __future__ import annotations

import pydantic


class BaseModel(pydantic.BaseModel):
    """Project-wide Pydantic base model with shared configuration.

    All GCR domain models should inherit from this class. Centralising the
    Pydantic config here means that project-wide defaults (strict validation,
    serialisation aliases, etc.) only need to be changed in one place.
    """

    model_config = pydantic.ConfigDict(
        # Disallow extra fields to catch typos in request payloads early.
        extra="forbid",
        # Validate default values so misconfigured models fail at import time.
        validate_default=True,
        # Use Python attribute names for serialisation (not aliases).
        populate_by_name=True,
    )
