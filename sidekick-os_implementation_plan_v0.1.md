
# SideKick OS — Technical Implementation Plan (v0.1)

## 1) Tech Stack (locked)

**Frontend & App Framework**
- **Next.js 14** (App Router, RSC where helpful)
- **TypeScript**, **TailwindCSS**
- **shadcn/ui** (Cards, Button, Input, Textarea, Badge, Progress, Tooltip, ScrollArea, Resizable, Tabs, Toast, DropdownMenu, Separator, Sheet/Drawer)
- **Lucide** icons
- **Framer Motion** (micro-interactions)
- **Recharts** (dashboard widgets, simple visuals)

**AI & Orchestration**
- **Vercel AI SDK v5 — REQUIRED**  
  Use SDK UI/hooks/streaming for chat, tools, and file uploads. Do **not** implement custom chat/stream primitives if SDK provides them.
- **OpenAI Agents SDK (TypeScript) — REQUIRED**  
  Orchestrator + Sub-Agents as tools; emit structured events for Activities/Observability.

**State & Data**
- **Zustand** (UI state, focused run, filters)
- **zod** (runtime validation for WorkflowDefinition, inputs, env)
- **In-memory** stores for v0.1 (runs, activities, traces); optional **SQLite/Prisma** in Stretch

**Build/Tests/Tooling**
- **ESLint/Prettier**, **Vitest** (unit/integration), optional **Playwright**
- **pnpm** or **npm** (your choice; plan assumes npm)

**Environment Variables**
- `OPENAI_API_KEY` (required)
- `SIDEKICK_MAX_CONCURRENCY` (default 3)
- `SIDEKICK_RUN_TIMEOUT_MS` (default 180000)
- `SIDEKICK_QUEUE_POLL_MS` (default 750)
- `SIDEKICK_OBSERVABILITY_ENABLED` (default true)
- `SIDEKICK_ADMIN_EMAILS` (CSV)
- `SIDEKICK_LOG_LEVEL` (`debug|info|warn|error`)
- `SIDEKICK_TRACE_SAMPLING` (0–1)
- `SIDEKICK_REDACTION_RULES` (JSON)

---

## 2) High-Level Architecture

```
app/ (Next.js)
  ├─ (root)/layout.tsx          # Three-pane shell (Resizable), dark theme
  ├─ page.tsx                   # Workbench chat (center)
  ├─ dashboard/page.tsx         # KPI & output widgets (default landing)
  ├─ workflows/page.tsx         # Workflow cards (Web Research, Email Draft)
  ├─ knowledge/page.tsx         # Uploads + parsing
  └─ settings/
      ├─ page.tsx               # Model/provider toggles (read-only)
      └─ admin/observability/
          ├─ page.tsx           # Run Inspector (admin-only)
          └─ [runId]/page.tsx   # Run detail (timeline, spans, replay)

components/
  ChatComposer.tsx, ChatStream.tsx, ActivityFeed.tsx,
  RunsTray.tsx, RunSwitcher.tsx, WorkflowCard.tsx,
  DashboardGrid.tsx, DashboardWidget.tsx, WidgetRegistry.ts

models/
  activity.ts, trace.ts, run.ts, memory.ts, workflow.ts, tenant.ts

server/
  agents/                       # Orchestrator + Sub-Agents (Agents SDK)
    orchestrator.ts
    subagents/ (planner, searcher, fetcher, chunker, synthesizer, citer,
                intentParser, styleAdapter, draftWriter, polisher, variantGen)
    registry.ts                 # Workflow Registry API
  events/                       # SSE broadcaster
    activities-stream.ts
  providers/                    # LLM, Embeddings, Search (mock now)
    llm.ts, embed.ts, search.ts, fetcher.ts
  memory/                       # MemoryGraph (in-memory stub)
    memory-graph.ts
  runs/
    scheduler.ts                # concurrency, queueing, cancellation

plugins/
  hello-research/ (example plugin)
docs/
  EXTENSIBILITY.md, OBSERVABILITY.md, journeys/
```

---

## 3) UX Requirements (non-negotiable)

- **ChatGPT-inspired**: token streaming, **Stop/Continue/Regenerate**, smart **follow-ups** chips, tidy tool result cards, **collapsible citations**, copy buttons, keyboard shortcuts.
- **Three panes**: Left (Nav), **Center (Chat)**, Right (**Activities**). Both side panes collapsible.
- **Concurrent runs**: **Runs Tray** (chips with progress ring + “thinking” label). Drill-down to steps/logs.
- **Admin-only Observability**: tucked under **Settings → Admin → Observability** (RBAC).

---

## 4) Data Contracts (selected types)

```ts
// Activities & Runs
export type ActivityStatus = 'queued'|'running'|'blocked'|'done'|'error';
export interface ActivityStepLog {
  id: string; name: string; status: ActivityStatus; progress: number;
  startedAt: number; endedAt?: number; message?: string;
}
export interface ActivityRun {
  id: string; title: string; workflow: string; status: ActivityStatus;
  steps: ActivityStepLog[]; createdAt: number;
  activeStepId?: string; priority?: 'low'|'normal'|'high'; parentRunId?: string;
}
export interface RunSummary {
  id: string; title: string; workflow: string; status: ActivityStatus;
  progress: number; activeStepName?: string; startedAt: number;
}

// Observability
export interface ActivityEvent {
  runId: string; stepId: string; stepName: string;
  status: ActivityStatus; progress?: number; ts: number;
  message?: string; payload?: Record<string, unknown>;
}
export interface TraceSpan {
  spanId: string; parentSpanId?: string; runId: string;
  stepId?: string; toolCallId?: string;
  name: string; status: 'ok'|'error'; startedAt: number; endedAt?: number;
  attrs?: Record<string, any>;
}

// Workflows (DSL)
export interface WorkflowStepDef {
  id: string; agent: string; input?: Record<string, any>;
  outputs?: string[]; next: string[]; tools?: string[];
}
export interface WorkflowDefinition {
  id: string; name: string; version: string;
  description?: string; steps: WorkflowStepDef[]; entry: string;
  ui?: { icon?: string; color?: string; inputFormSchema?: Record<string, any> };
  permissions?: string[];
}
```

---

## 5) Server Interfaces & Routes

**AI Chat & Tools**
- `POST /api/chat`  
  Uses **Vercel AI SDK v5** chat route pattern. Streams tokens + tool UI messages to the client. Wrap all tool calls via the **Orchestrator** (don’t call sub-agents directly from UI).

**Activities Stream (SSE)**
- `GET /api/activities/stream?runId=<id>`  
  Multiplex per `runId` and support an **aggregate** stream for the Runs Tray.

**Uploads**
- `POST /api/uploads` → parse, chunk, (stub) embed, put in **MemoryGraph**; return doc/section/chunk IDs.

**Plugin Registry**
- `GET /api/plugins/registry` → enumerate manifests from `/plugins/**/manifest.json`.

**Runs (admin/observability)**
- `GET /api/runs?status=&limit=` → list summaries
- `GET /api/runs/:runId` → detail (steps, traces, metadata)
- `POST /api/runs/:runId/cancel` → cooperative cancellation

---

## 6) Orchestrator, Sub-Agents & Scheduler

**Orchestrator**
- Accepts `intent + inputs + workflowId?`
- If no workflow specified, **classify** → select workflow → show **Plan** (small, confirmable)
- For each step:  
  1) emit `TraceSpan` start + `ActivityEvent` (Queued→Running)  
  2) call sub-agent (Agents SDK tool)  
  3) emit `TraceSpan` end + `ActivityEvent` (progress, message)  
  4) route outputs to next steps (graph)
- On error: backoff/retry (N=2), mark step/run, surface in Activities

**Sub-Agents** (Agents SDK tools)
- Research: `Planner`, `Searcher`, `Fetcher`, `Chunker`, `Synthesizer`, `Citer`  
- Email: `IntentParser`, `StyleAdapter`, `DraftWriter`, `Polisher`, `VariantGenerator`

**Run Scheduler**
- Enforce `SIDEKICK_MAX_CONCURRENCY` per user/tenant
- Queue overflow runs with ETA; support **Cancel/Pause/Resume**
- Provide **cancellation tokens** down to sub-agents

---

## 7) Client Composition (Vercel AI SDK v5 first)

**Workbench (Center)**
- `useChat()` (or equivalent v5 hook) for streaming chat & tool calls
- Buttons: **Stop**, **Continue**, **Regenerate**
- **Follow-up chips** render under answers; clicking injects templated prompts
- Message UI: Markdown, code with **copy**, **collapsible citations**, plan/tool result cards

**Activities (Right)**
- Subscribe to aggregate SSE for **Runs Tray** (chips with dot, progress ring, “thinking” label)
- Detailed **ActivityFeed** bound to focused `runId`
- Controls per run: **Pause/Resume**, **Cancel**, **Retry step**

**Navigation (Left)**
- **Dashboard**, **Workbench**, **Workflows** (driven by Registry), **Knowledge**, **Settings**

**Dashboards**
- `DashboardGrid` → `DashboardWidget` → `WidgetRegistry`
- MVP widgets: My Work Today KPIs, Runs by Status, Recent Research Briefs, Email Drafts, Upcoming Calendar

**Observability (Admin)**
- `/settings/admin/observability` → paginated runs; filters; export JSON
- `/settings/admin/observability/[runId]` → timeline, spans, redacted I/O, **Replay**

---

## 8) Extensibility (Plugins)

- Directory: `plugins/<name>/manifest.json`, `server/index.ts` (register), `server/agents/*`, optional `client/card.tsx`
- Core loads manifests at boot; **Workflow Registry** exposes typed list to UI
- **Example**: `hello-research` (Planner→Searcher) already provided

---

## 9) Security, Privacy, RBAC

- **Admin-only** Observability protected by RBAC (`SIDEKICK_ADMIN_EMAILS`)
- PII **redaction** before persistence/export of traces
- Upload size/type guards; antivirus scan hook (future)
- Rate limiting on tool routes; per-tenant model usage caps (future)

---

## 10) Testing Strategy

- **Unit**: Sub-agents (tools) with deterministic inputs/outputs, Orchestrator graph transitions, MemoryGraph ops
- **Integration**: End-to-end run (research, email) → assert ordered events and streamed UI deltas
- **UI**: Chat streaming controls, Runs Tray chip updates, Activities drill-down
- **Fixtures**: `/tests/__fixtures__` for mock search/fetch/email examples

---

## 11) Milestones & Task Checklist

**Milestone A — Shell & Chat (Day 1–2)**
- [ ] App shell (three panes; collapsible sides; dark theme)
- [ ] Install shadcn/ui components; wire Tailwind + Framer Motion
- [ ] Chat page using **Vercel AI SDK v5** streaming; **Stop/Continue/Regenerate**

**Milestone B — Orchestrator & Activities (Day 3–5)**
- [ ] In-memory Run store + **Run Scheduler**
- [ ] Activities SSE (`/api/activities/stream?runId=...` + aggregate)
- [ ] **Runs Tray** + **ActivityFeed**; Pause/Resume/Cancel

**Milestone C — Workflows (Day 6–8)**
- [ ] Web Research pipeline (mock Search/Fetch providers, real synth + citations)
- [ ] Email Draft pipeline (Subject/Body + 3 variants; “Use my style” toggle)
- [ ] Quick Actions in composer for both workflows

**Milestone D — Memory & Uploads (Day 9)**
- [ ] MemoryGraph stub; upload → parse → chunk → link
- [ ] Style samples recognized for email drafting

**Milestone E — Dashboards & Admin (Day 10–11)**
- [ ] Dashboard widgets (5)
- [ ] Observability (admin-only) pages + baseline TraceSpan capture

**Milestone F — Extensibility Hooks (Day 12)**
- [ ] Workflow Registry + load `hello-research` plugin
- [ ] `/docs/EXTENSIBILITY.md`, `/docs/OBSERVABILITY.md`, `docs/journeys/` (3 demo scripts)

**Milestone G — Hardening (Day 13–14)**
- [ ] Tests (unit + integration + basic UI)
- [ ] Error boundaries, redaction hook, env validation with zod
- [ ] README: run instructions, architecture diagram, **“Vercel AI SDK v5 first”** policy

---

## 12) Install & Setup (starter)

```bash
# Create project & deps
npx create-next-app@latest sidekick-os --ts --eslint --tailwind
cd sidekick-os

# UI & charting
# (Install shadcn/ui per official steps, then add components listed above)
npm i lucide-react framer-motion recharts zustand zod

# AI & agents
npm i ai              # Vercel AI SDK v5
npm i @openai/agents  # OpenAI Agents SDK (TS)

# Dev & tests
npm i -D eslint prettier vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom
```

---

## 13) Acceptance Criteria (DoD)

- Chat uses **Vercel AI SDK v5** components/hooks; **Stop/Continue/Regenerate**; follow-up chips; copy-code; **collapsible citations**
- Launch & monitor **3+ concurrent workflows**; **Runs Tray** chips show progress + “thinking”
- Activities pane streams step progress; drill-down to step logs and related chat
- Two pipelines complete: **Web Research** (citations) + **Email Draft** (3 variants + style toggle)
- MemoryGraph stub + uploads chunking linked to style learning
- Dashboards with 5 widgets, live updates; reorderable layout
- Observability baseline (admin-only): correlation IDs, spans, 24h retention, redaction hook
- Extensibility hooks: Workflow Registry + example plugin; docs for adding a bespoke workflow
