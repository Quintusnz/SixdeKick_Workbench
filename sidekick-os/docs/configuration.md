# Configuration

Set the following environment variables before running SideKick Workbench MVP. Defaults apply where noted; override in .env.local.

| Variable | Required | Description | Default |
| --- | --- | --- | --- |
| OPENAI_API_KEY | Yes | API key used by orchestrator and sub-agents for model calls. | n/a |
| SIDEKICK_MAX_CONCURRENCY | No | Maximum concurrent workflows per user. | 3 |
| SIDEKICK_RUN_TIMEOUT_MS | No | Milliseconds before a workflow run times out. | 180000 |
| SIDEKICK_QUEUE_POLL_MS | No | Poll interval for scheduler queue processing. | 750 |
| SIDEKICK_OBSERVABILITY_ENABLED | No | Enables admin observability surfaces when 	rue. | 	rue |
| SIDEKICK_ADMIN_EMAILS | No | Comma-separated list of admin email addresses allowed to access observability views. | n/a |
| SIDEKICK_LOG_LEVEL | No | Log verbosity (debug, info, warn, error). | info |
| SIDEKICK_TRACE_SAMPLING | No | Sampling rate (0-1) for trace collection. | 1 |
| SIDEKICK_REDACTION_RULES | No | JSON array defining redaction patterns applied before logging/export. | n/a |

Place secrets in .env.local and never commit them. During development, copy .env.example to .env.local and fill in values.
