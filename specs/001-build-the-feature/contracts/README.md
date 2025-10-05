# Contracts: AI Agent Pipelines API

## 1. POST `/api/chat`
- **Purpose**: Initiate a workflow run (research or email) via Vercel AI SDK chat route.
- **Auth**: Workspace session cookie + CSRF token.
- **Headers**: `Content-Type: application/json`, `Accept: text/event-stream` (handled by SDK).
- **Request Body**:
  ```json
  {
    "messages": [
      { "role": "user", "content": "Start a web research run about..." }
    ],
    "workflow": "research" | "email",
    "attachments": [
      { "id": "asset_123", "type": "style_sample" }
    ]
  }
  ```
- **Responses**:
  - `200 OK` streaming chunks containing plan, activity updates, final output.
  - `400 Bad Request` for unsupported workflow.
  - `401 Unauthorized` if session missing.
- **Notes**:
  - Emits tool call metadata (`tool`, `arguments`) inline with Vercel AI SDK v5 UIMessage types.
  - Returns `runId` in initial assistant message for Runs Tray linking.

## 2. GET `/api/activities/stream`
- **Purpose**: Subscribe to ActivityEvent feed (per-run or aggregate).
- **Query Params**:
  - `runId` (optional): filter to specific run.
  - `aggregate=true` (optional): receive multi-run summaries.
- **Auth**: Same as chat route; admin not required.
- **Response**: `text/event-stream` with JSON payload per event.
- **Event Shape**:
  ```json
  {
    "runId": "run_123",
    "stepId": "planner",
    "status": "running",
    "progress": 45,
    "message": "Collecting SERP results",
    "ts": 1707043200000
  }
  ```
- **Error Handling**: heartbeat comments every 20s; stream closes on auth failure.

## 3. GET `/api/runs`
- **Purpose**: Admin-only listing of recent runs with trace summary.
- **Auth**: Workspace Admin role required.
- **Query Params**: `limit` (default 20, max 100), `status`, `workflow`.
- **Response**: `200 OK` JSON array of `ActivityRun` snapshots including `traceCount` and `retentionExpiry`.
- **Errors**: `403 Forbidden` when non-admin requests.

## 4. GET `/api/runs/{runId}`
- **Purpose**: Retrieve run details plus traces for Run Inspector.
- **Auth**: Workspace Admin role required.
- **Response**:
  ```json
  {
    "run": { ...ActivityRun },
    "steps": [ ...ActivityStep ],
    "traces": [
      {
        "spanId": "span_1",
        "name": "Searcher.call",
        "status": "ok",
        "attributes": { "tokens": 245 }
      }
    ]
  }
  ```
- **Notes**: Traces older than 60 days are purged; endpoint returns `410 Gone` if run expired.

## 5. POST `/api/runs/{runId}/cancel`
- **Purpose**: Cancel an active run; accessible to run owner or Admins.
- **Request Body**:
  ```json
  {
    "reason": "user_stop" | "timeout" | "admin_cancel"
  }
  ```
- **Responses**:
  - `202 Accepted`: cancellation token registered.
  - `409 Conflict`: run already finished.

## 6. SSE Tool Events (`tool:<name>`)
- **Emitted By**: Vercel AI SDK stream during sub-agent execution.
- **Usage**: UI surfaces per-step progress, citations, and email drafts incrementally.
- **Payload**:
  ```json
  {
    "tool": "planner",
    "event": "step_complete",
    "data": { "outline": ["Search", "Fetch", "Synthesize"] }
  }
  ```

## RBAC & Retention
- `Admin` role required for Run Inspector endpoints (`/api/runs*`).
- Trace data expires 60 days after `completedAt`; responses include `retentionExpiry` ISO timestamp.
- Cancel endpoint validates requester is run owner or Admin.

## Error Envelope
All error responses follow:
```json
{
  "error": {
    "code": "RUN_NOT_FOUND",
    "message": "Run run_123 not found"
  }
}
```

---
Generated on 2025-10-04.