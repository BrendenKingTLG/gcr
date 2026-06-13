"""CDK application entry point.

Each deployment environment (dev, staging, prod) is a separate CDK stack
instantiation so that environment-specific configuration (account, region,
instance sizes, replica counts) is isolated and independently deployable.

Usage:
    cd infra && uv run cdk deploy --context env=dev
"""

from __future__ import annotations

import aws_cdk as cdk
from stacks.api_stack import ApiStack

application = cdk.App()

deployment_environment = application.node.try_get_context("env") or "dev"

ApiStack(
    scope=application,
    construct_id=f"GcrApi-{deployment_environment}",
    environment_name=deployment_environment,
    env=cdk.Environment(
        account=application.node.try_get_context("account"),
        region=application.node.try_get_context("region") or "us-east-1",
    ),
)

application.synth()
