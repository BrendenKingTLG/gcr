"""CDK stack definition for the GCR API service.

Provisions the compute, networking, and IAM resources needed to run the
FastAPI service in a given deployment environment. Resources are tagged
with the environment name so costs can be tracked per environment in AWS
Cost Explorer.
"""

from __future__ import annotations

import aws_cdk as cdk
import constructs


class ApiStack(cdk.Stack):
    """Provision infrastructure for the GCR API FastAPI service.

    Args:
        scope: The CDK construct scope (typically the App).
        construct_id: Unique identifier for this stack within the app.
        environment_name: Deployment environment name (e.g. ``"dev"``,
            ``"staging"``, ``"prod"``). Used to namespace resource names
            and select environment-specific configuration.
        **kwargs: Additional keyword arguments forwarded to :class:`cdk.Stack`.
    """

    def __init__(
        self,
        scope: constructs.Construct,
        construct_id: str,
        *,
        environment_name: str,
        **kwargs: object,
    ) -> None:
        super().__init__(scope, construct_id, **kwargs)

        self._environment_name = environment_name

        cdk.Tags.of(self).add("environment", environment_name)
        cdk.Tags.of(self).add("project", "gcr")

        # TODO: add ECS Fargate service, ALB, and RDS resources here.
