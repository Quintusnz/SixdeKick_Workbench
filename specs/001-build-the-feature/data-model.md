# Data Model: AI Agent Pipelines in Workbench

## ActivityRun
- **Description**: Represents a workflow execution initiated from the Workbench.
- **Key Fields**:
  - `id`: string (UUID)
  - `title`: string
  - `workflow`: enum (`research`, `email`, `plugin` id)
  - `status`: enum (`queued`, `running`, `blocked`, `done`, `error`, `cancelled`)
  - `createdAt`: number (epoch ms)
  - `startedAt`: number | null
  - `completedAt`: number | null
  - `activeStepId`: string | null
  - `priority`: enum (`low`, `normal`, `high`)
  - `ownerId`: string (workspace user id)
  - `queuedPosition`: number | null
- **Relationships**:
  - Has many `ActivityStep` records.
  - One-to-one with `RunOutputPackage`.
  - Linked to many `TraceRecord` entries.
- **Rules**:
  - Max five simultaneous `running` runs per user; others must be `queued`.
  - Status transitions: `queued` ? `running` ? (`done` | `error` | `cancelled`).

## ActivityStep
- **Description**: Captures the state of each orchestrated step.
- **Key Fields**:
  - `id`: string (unique within run)
  - `runId`: string (foreign key)
  - `name`: string (human-readable step label)
  - `status`: enum (`queued`, `running`, `blocked`, `done`, `error`, `cancelled`)
  - `progress`: number (0-100)
  - `message`: string | null
  - `startedAt`: number | null
  - `endedAt`: number | null
  - `toolCallId`: string | null (Agents SDK reference)
- **Relationships**:
  - Belongs to `ActivityRun`.
  - Has many `ActivityEvent` snapshots (for audit).

## ActivityEvent
- **Description**: Streamed event payload for SSE consumers.
- **Fields**:
  - `runId`: string
  - `stepId`: string
  - `stepName`: string
  - `status`: enum
  - `progress`: number | null
  - `ts`: number
  - `message`: string | null
  - `payload`: Record<string, unknown> | null
- **Notes**:
  - Serialized as newline-delimited JSON.
  - Events retained for 60 days alongside traces.

## RunOutputPackage
- **Description**: Final artifacts delivered to the user per workflow.
- **Variants**:
  - `research`: `{ summary: string; keyFindings: Finding[]; citations: Citation[] }`
  - `email`: `{ subject: string; body: string; variants: EmailVariant[] }`
- **Supporting Types**:
  - `Finding`: `{ heading: string; details: string }`
  - `Citation`: `{ id: string; title: string; url: string; excerpt: string }`
  - `EmailVariant`: `{ subject: string; body: string; tone: string }`
- **Rules**:
  - Stored atomically when run reaches `done`.
  - Regenerate action overwrites prior package after user confirmation.

## TraceRecord
- **Description**: Diagnostic span captured for observability.
- **Key Fields**:
  - `spanId`: string
  - `parentSpanId`: string | null
  - `runId`: string
  - `stepId`: string | null
  - `toolCallId`: string | null
  - `name`: string
  - `status`: enum (`ok`, `error`)
  - `startedAt`: number
  - `endedAt`: number | null
  - `attributes`: Record<string, unknown>
  - `redacted`: boolean (default false)
- **Rules**:
  - Only workspace Admins can query.
  - Purge job deletes records older than 60 days.

## UserContext
- **Description**: Captures initiating user metadata for workflow personalization.
- **Fields**:
  - `userId`: string
  - `workspaceId`: string
  - `roles`: string[] (includes `admin`)
  - `styleSamples`: UploadedAsset[] | null
  - `tonePreference`: string | null
- **Usage**:
  - Provided to orchestrator for tone/style decisions.
  - Used by RBAC guard before exposing Run Inspector.

## SchedulerTicket
- **Description**: Internal queue item controlling run concurrency.
- **Fields**:
  - `ticketId`: string
  - `runId`: string
  - `userId`: string
  - `enqueuedAt`: number
  - `expiresAt`: number | null (for stale queue cleanup)
- **Rules**:
  - Tickets released when run completes or cancels.
  - Stale tickets auto-expire to prevent deadlocks.

---
Generated on 2025-10-04.