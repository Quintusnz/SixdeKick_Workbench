# Observability

SideKick Workbench streams orchestration telemetry into the Activities pane and admin-only Run Inspector.

## Event Model
- **Activity Events**: emitted by sub-agents for step lifecycle updates (queued, running, done, error). Delivered via Server-Sent Events at /api/activities/stream.
- **Run Summaries**: computed from the in-memory store to power the Runs Tray and dashboard widgets.
- **Trace Spans (stub)**: captured through server/events/trace-recorder.ts and intended for future export to OpenTelemetry.

## Admin Access
The observability pages live under Settings ? Admin ? Observability and should be gated by SIDEKICK_ADMIN_EMAILS. v0.1 ships without authentication to keep the MVP focused on UI. Wire role checks before production deployment.

## Extending
- Swap the in-memory store in server/runs/persistence.ts with SQLite or a hosted Postgres to persist run history.
- Replace SSE with WebSockets or Vercel Realtime to backpressure large teams.
- Forward TraceSpan records to your tracing provider for complete flamegraphs.
