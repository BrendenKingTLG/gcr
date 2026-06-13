"""Structured logging configuration for all GCR services.

Provides a factory function that returns a consistently configured logger.
Each service should call get_logger(__name__) at module level rather than
configuring logging independently.
"""

from __future__ import annotations

import logging
import sys


def get_logger(logger_name: str) -> logging.Logger:
    """Create and return a consistently configured logger for the given name.

    Configures a StreamHandler that writes to stdout with a structured format
    that includes the timestamp, log level, logger name, and message. Calling
    this function multiple times with the same name returns the same logger
    instance (standard Python logging behaviour).

    Args:
        logger_name: The name for the logger, typically passed as ``__name__``
            from the calling module so the logger hierarchy mirrors the package
            hierarchy.

    Returns:
        A configured :class:`logging.Logger` instance.

    Example:
        >>> logger = get_logger(__name__)
        >>> logger.info("Service started")
    """
    logger = logging.getLogger(logger_name)

    if not logger.handlers:
        stdout_handler = logging.StreamHandler(sys.stdout)
        log_formatter = logging.Formatter(
            fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
            datefmt="%Y-%m-%dT%H:%M:%S",
        )
        stdout_handler.setFormatter(log_formatter)
        logger.addHandler(stdout_handler)
        logger.setLevel(logging.INFO)

    return logger
