# Performance Notes (v0.1)

- Target chat response latency under 4s for the stubbed orchestrator. Replace with real model calls before benchmarking production.
- Activities SSE updates emit every 400ms per step. Tune PROGRESS_INTERVAL in server/runs/scheduler.ts when integrating real agents.
- Dashboard widgets rely on in-memory state; no expensive queries yet. When persistence is added, consider caching aggregated metrics.
