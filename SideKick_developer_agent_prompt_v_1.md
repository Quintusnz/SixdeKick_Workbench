# Build “SideKick Workbench” MVP — Three‑Pane AI Workbench (Next.js + shadcn/ui + Vercel AI SDK v5 + OpenAI Agents)

You are a senior full‑stack developer. Implement **v0.1** of an AI “operating system” for knowledge workers: a three‑pane web app that lets a user run AI workflows (web research, email drafting) with real‑time visibility into agent activity. Keep the UI sleek, minimal, and highly informative.

## Vision & UX
- **Layout:** Three panes: **Left = Navigation**, **Center = Workbench/Chat**, **Right = Activities**. Left/right are **collapsible**; center expands to full width when either side is hidden.
- **Look & feel:** Use **AI Vantage** color palette (primary: `#2B2D42`, neutrals `#8D99AE/#EDF2F4`, accents `#EF233C/#D90429`). Use the **provided images** as visual references for spacing, density, and card motifs.
- **Components:** Use **Next.js App Router + TypeScript + Tailwind + shadcn/ui**, **Lucide** icons, **Framer Motion** for subtle micro‑interactions (pane reveal, list reordering, progress ticks), and **Vercel AI SDK v5** for streaming AI UX. **Policy:** *Prefer Vercel AI SDK v5 AI/Assistant UI components wherever available (chat, messages, file uploads, streaming helpers, server actions). Do **not** build custom chat/AI components if the SDK provides them; only wrap with shadcn/ui for styling/layout. Avoid bespoke streaming or message stores—use the SDK’s primitives first.*
- **Accessibility & Responsiveness:** Keyboard accessible (tab order, ARIA where needed), responsive down to 1024px (right pane auto-collapses by default on narrow widths), dark‑mode default.


### ChatGPT‑Inspired UX (Design Reference)
*We won’t copy proprietary assets or branding; we adopt proven interaction patterns for clarity and speed.*
- **Token‑by‑token streaming** with **Stop generating** and a **Continue** affordance if the stream pauses.
- **Smart follow‑ups** beneath answers (chips such as *Refine tone*, *Add sources*, *Turn into tasks*).
- **Inline tool results** as tidy cards (tables, code blocks with copy buttons, attachment previews) with **collapsible citations**.
- **Message actions:** Regenerate, Retry with edits, Copy, Insert into composer.
- **Keyboard shortcuts:** `Enter` to send, `Shift+Enter` newline, `/` focuses composer.
- **Thread hygiene:** clear separators between user prompts, agent plans, tool outputs, and final answers.

## User Workflows & Journeys (How People Use SideKick OS)
**Primary user:** office/knowledge worker (consultant, PM, analyst, marketer, founder). Daily work includes: checking/responding to email, creating proposals and documents, researching topics, managing tasks, planning new work, ideating, writing social posts and marketing material, and analyzing/reporting on data.

**Usage model — Conversational Command Center:** The user talks to the agent in the **center chat** and issues natural instructions (typed or voice, future). The **Orchestrator Agent** classifies intent, selects a workflow (or asks 1–2 clarifying questions if needed), presents a brief **Plan** preview, then executes a **Sub‑Agent** graph. Status streams into **Activities**; results return to chat as **high‑quality assets** (draft email, research brief, proposal outline, social post, report), which the user can review, tweak, and export.

**Zero‑to‑Done lifecycle:**
1. **Intent** — user states the goal in chat.
2. **Clarify** — agent asks minimal questions only if required.
3. **Plan** — orchestrator shows steps/tools and any permissions; user can accept or tweak.
4. **Execute** — sub‑agents run; Activities shows progress/steps.
5. **Present** — output appears as a preview card (email editor, brief, document outline, table/report) with quick actions.
6. **Refine** — user gives follow‑ups ("shorter… friendlier… add source X"); agent iterates; versions retained.
7. **Finalize/Act** — export (Copy/Markdown/Docx/PDF), create tasks/calendar items, or (later) send via connectors.
8. **Learn** — MemoryGraph updates preferences/style and links produced assets for future reuse.

**Out‑of‑the‑box task flows (examples):**
- **Email triage & reply:** Summarize a thread → suggest reply ("Use my style") → user edits → save/send (stub).
- **Research brief:** Topic → plan/search/fetch/chunk → synthesize with citations → export brief.
- **Proposal generator:** Provide client + offer → create outline + sections using uploaded exemplars → refine → export doc.
- **Task planning:** "Turn this chat into tasks" → extract tasks + due dates → list in app (sync later).
- **Idea → social post:** Give angle + audience → draft LinkedIn/Twitter post + alt variants → export/schedule (stub).
- **Data → report:** Upload CSV → agent analyzes, recommends charts/tables → returns insights + table to copy/export.

**Quick actions (composer):** *Draft email*, *Summarize thread*, *Research a topic*, *Generate proposal*, *Create task plan*, *Write social post*, *Analyze CSV*. Uploads (emails/proposals) inform style via RAG later.

---

## Core Features (MVP)

### Agent-Orchestrated Execution
- **Orchestrator Agent** coordinates all workflows. It plans tasks, selects/dispatches **Sub‑Agents**, aggregates results, and emits structured status events.
- **Sub‑Agents** are small, single‑purpose tools (e.g., Planner, Searcher, Retriever, Synthesizer, Citer; IntentParser, StyleAdapter, DraftWriter, Polisher, VariantGenerator). Each sub‑agent reports progress via the shared event bus.
- Implement agents with **OpenAI Agents SDK** tools, but surface all UX through **Vercel AI SDK v5** components and streaming; do not re‑implement SDK features that already exist.
1. **Chat Workbench (Center Pane)**
   - Streaming assistant chat via **Vercel AI SDK v5** with **Stop/Continue** and **Regenerate** controls.
   - Input area with: multiline editor, upload button (PDF/TXT/MD/EML), quick actions for the two starter workflows, and **suggested follow‑ups** shown under responses.
   - Message bubbles support Markdown, code blocks (with **copy**), **collapsible citations**, and “tool call” status chips (e.g., *Planning… Searching… Synthesizing…*).

2. **Navigation (Left Pane)**
   - Sections: **Dashboard**, **Home (Workbench)**, **Workflows** *(dynamic: default + bespoke from Registry)*, **Knowledge (Uploads)**, **Settings**. (Optional later: **Calendar**.)
   - Collapsible with a hover‑expand mini mode (icons only). Use shadcn **Resizable** and **Sheet/Drawer** where helpful.

3. **Activities (Right Pane)**
   - Real‑time, multi‑run job feed showing **agent runs** with: title, status (Queued/Running/Blocked/Done/Error), active step name, progress %, and timestamps.
   - **Multi‑Run at a Glance:** A pinned **Runs Tray** (at the top of the right pane and mirrored as an optional slim bar above the chat) lists concurrent runs as chips with a status dot + progress ring + short *thinking label* (current step summary, e.g., *Planning… Searching… Synthesizing…*). Clicking a chip focuses its run.
   - **Drill‑down:** Expand a run to see step logs; click a step to jump to the related chat message/output. A compact "thinking" banner remains visible while drilling down.
   - **Controls & Filters:** Pause/Resume/Cancel at run level; filters for Running/Queued/Completed; sort by start time or progress; Group by Workflow.
   - **Queueing:** If concurrency limit is reached, new runs queue with ETA and dependency notes.

4. **Dashboards**
   - **Purpose:** Give the user at‑a‑glance visibility into agent runs, workflow outcomes, and personal productivity KPIs.
   - **Widgets (MVP):**
     - *My Work Today* (active runs, completed, errors, average latency).
     - *Agent Runs by Status* (bar/pie over last 24h/7d).
     - *Recent Research Briefs* (list, open in chat).
     - *Email Drafts* (latest 5 with quick actions: Open/Copy/Delete).
     - *Upcoming Calendar* (read‑only list for now).
   - **Behavior:** Drag‑reorder widgets, save layout per user, time‑range filter (Today/7d/30d). Live‑update via the same Activities event stream.
   - **Tech:** shadcn/ui Cards + **Recharts** for simple visualizations. Theme via Tailwind; no custom chart palette hard‑coding.

5. **Memory (Graph) & RAG Hooks**
   - Define a **MemoryGraph** interface (add/get/update for user prefs, writing style, doc nodes, relationships). Provide an **in‑memory stub** now; later we’ll back with **Zep (graph memory)** or **Graffiti**.
   - On upload, extract text (basic PDF/TXT/MD/EML parsing), create nodes/edges (Doc → Sections → Chunks), and store embeddings (stub provider). Keep provider‑agnostic interfaces so we can swap stores later.

## Starter Workflows (Agent Pipelines)
Each pipeline is a **directed graph of Sub‑Agents** under an **Orchestrator Agent**. The orchestrator emits step events (Queued/Running/Done/Error, progress %) consumed by the Activities pane.

1. **Web Research Pipeline**
   - **Agents:** `Planner → Searcher → Fetcher → Chunker → Synthesizer → Citer`.
   - **Provider Interfaces:** `SearchProvider`, `Fetcher` remain, but are called by the **Searcher/Fetcher sub‑agents**.
   - **UX:** Stream *intermediate findings* to chat using **Vercel AI SDK v5** streaming helpers; final message includes citations.
   - **Activities:** Each sub‑agent updates a step with progress and timestamps.

2. **Email Crafting Pipeline**
   - **Agents:** `IntentParser → StyleAdapter (optional from MemoryGraph) → DraftWriter → Polisher → VariantGenerator → (SendStub)`.
   - **UX:** Output **Subject + Body + 3 Variants** with actions (Copy, Refine). "Use my style" toggle pulls from MemoryGraph.
   - **Activities:** Each sub‑agent reports status; errors bubble to orchestrator with retry policy.

## Extensibility & Bespoke Workflows (Design Now, Build Later)
- **Goal:** Allow tenant‑ or client‑specific **bespoke workflows** to be added alongside the default set without codebase forks.
- **Registry Pattern:** Implement a lightweight **Workflow Registry** that discovers workflows from `/plugins/**/manifest.json` (server side) and exposes a typed list to the UI. Left‑pane **Workflows** reads from this registry.
- **Workflow Definition (DSL):** Define a **`WorkflowDefinition`** (JSON/TS) describing a directed graph of **Sub‑Agents** with step I/O, required tools, and UI metadata (icon, color, input form schema). Validate with **zod**.
- **Packaging:** Each bespoke workflow ships as a **plugin** with a manifest, server entry (agents/tools), and optional client card. Version with **semver**; orchestrator selects the highest compatible version per tenant.
- **Permissions & Sandbox:** Plugins declare connectors/permissions (e.g., Gmail, Calendar). Enforce allowlist, rate limits, and audit logs. Prefer **Edge Runtime** where possible.
- **Provider Abstraction:** Workflows use the existing **LLM/Search/Embedding** interfaces; no direct provider coupling. Memory (Zep/Graffiti) accessed via **MemoryGraph** API only.
- **Feature Flags & Tenant Config:** Enable/disable workflows per tenant via a simple **TenantConfig**. Support staged rollout and A/B.
- **UI:** Default cards for each workflow are auto‑rendered from metadata. Orchestrator emits events under a unique `runId` regardless of workflow origin.
- **Docs:** Include `/docs/EXTENSIBILITY.md` with examples for creating and registering a new workflow plugin.

## Observability & Debugging (Design Now, Build Later)
- **Goals:** Full transparency and debuggability of every run: who/when, inputs/outputs (PII‑redacted), tool calls, timings, model params, errors; plus **replayability** of a run.
- **Placement & RBAC:** Observability is **admin‑only**. The UI lives at **Settings → Admin → Observability** and is hidden from regular users. The Activities pane exposes a "View details" deep link **only if** `isAdmin(user)`; non‑admins see status only.
- **Correlation IDs:** Propagate `runId → stepId → toolCallId` through server logs, Activities SSE, chat UI messages (as AI SDK v5 metadata), and provider calls.
- **Trace Model:** Emit **Trace spans** for: orchestrator planning, each sub‑agent call, network I/O (search/fetch), embeddings, and synthesis. Include latency, token counts, and error info.
- **Storage (phased):** v0.1 in‑memory buffer (24h) → later SQLite/Prisma → Postgres. All persisted events pass through a **PII redaction** step (configurable rules).
- **Instrumentation Hooks:** Wrapper around Agents SDK tool calls to emit `ActivityEvent` + `TraceSpan` **before/after** execution. Wrap Search/Fetcher providers similarly. Capture AI SDK v5 stream lifecycle (start/end/token deltas).
- **UI:** **Run Inspector** located at `/settings/admin/observability` (list, filters, export). Detail view at `/settings/admin/observability/[runId]` shows timeline, spans, redacted inputs/outputs, and a **Replay** button. No primary‑nav item; discoverable only via Settings for admins.
- **Config:** `SIDEKICK_LOG_LEVEL=debug|info|warn|error`, `SIDEKICK_TRACE_SAMPLING=0.1`, `SIDEKICK_REDACTION_RULES` (JSON), **`SIDEKICK_OBSERVABILITY_ENABLED=true|false`**, **`SIDEKICK_ADMIN_EMAILS`** (comma‑separated).
- **Future:** OpenTelemetry exporter, Sentry (errors), PostHog (product analytics), latency SLOs (p50/p95/p99), error heatmaps by step/agent.

## Architecture & Implementation Notes
- **Next.js:** App Router, TypeScript, route handlers for server actions. Organize features by module.
- **Vercel AI SDK v5 (Required):** Use SDK **AI/Assistant UI components** and streaming primitives for chat UI, tool calls, file uploads, and server actions. *Do not custom‑build equivalents unless a gap exists.*
- **OpenAI Agents SDK (agents‑js):** Implement the **Orchestrator Agent** and **Sub‑Agents** as tools. Tools emit structured `ActivityEvent` logs consumed by the Activities feed.
- **Concurrency & Scheduling:** Support **multiple concurrent runs** per user/tenant. Implement a lightweight **Run Scheduler** that assigns `runId`s, enforces `SIDEKICK_MAX_CONCURRENCY` (per‑user and per‑tenant), and queues overflow. Provide **cancellation tokens** per run/step. Ensure SSE multiplexing by `runId` and thread‑safe event bus operations.
- **State:** UI state with **Zustand** (pane widths, filters, focused run). Activity feed subscribes via **SSE** (or experimental websockets) from `/api/activities?runId=...` and an **aggregate** stream for the Runs Tray.
- **Event Bus:** Server‑side event emitter for agent step events; persisted to in‑memory store now; replaceable later.
- **Provider Abstraction:** Centralize model/embedding/search providers. OpenAI default; keep swap‑ready interfaces.
- **Charts:** Use **Recharts** for KPI/overview visuals in dashboards; theme via Tailwind variables; prefer simple bar/line/pie.
- **Errors & Retries:** Orchestrator handles per‑step retries with backoff; emits error events the UI displays with recovery actions.
- **Config:** `SIDEKICK_MAX_CONCURRENCY`, `SIDEKICK_RUN_TIMEOUT_MS`, `SIDEKICK_QUEUE_POLL_MS`.

## Data Models (Type Hints)
```ts
// Activities & Runs
type ActivityStatus = 'queued'|'running'|'blocked'|'done'|'error'
interface ActivityStepLog { id:string; name:string; status:ActivityStatus; progress:number; startedAt:number; endedAt?:number; message?:string }
interface ActivityRun {
  id:string; title:string; workflow:'research'|'email'|string;
  status:ActivityStatus; steps:ActivityStepLog[]; createdAt:number;
  activeStepId?: string; priority?: 'low'|'normal'|'high'; parentRunId?: string
}
interface RunSummary { id:string; title:string; workflow:string; status:ActivityStatus; progress:number; activeStepName?:string; startedAt:number }

// Memory Graph
interface MemoryNode { id:string; type:'pref'|'doc'|'section'|'chunk'|'style'; content?:string; meta?:Record<string,any> }
interface MemoryEdge { from:string; to:string; type:string }

// Dashboards
type WidgetType = 'kpis'|'statusChart'|'list'|'calendar'
interface DashboardWidget { id: string; type: WidgetType; title: string; position: { row: number; col: number; w: number; h: number }; config?: Record<string, any> }
interface DashboardView { id: string; ownerUserId: string; title: string; widgets: DashboardWidget[]; timeRange: 'today'|'7d'|'30d' }

// Extensibility
interface WorkflowStepDef { id: string; agent: string; input?: Record<string, any>; outputs?: string[]; next: string[]; tools?: string[] }
interface WorkflowDefinition { id: string; name: string; version: string; description?: string; steps: WorkflowStepDef[]; entry: string; ui?: { icon?: string; color?: string; inputFormSchema?: Record<string, any> }; permissions?: string[] }
interface PluginManifest { id: string; version: string; workflows: string[]; permissions: string[] }
interface TenantConfig { id: string; enabledWorkflows: string[]; featureFlags?: Record<string, boolean> }

// Observability
interface ActivityEvent { runId:string; stepId:string; stepName:string; status:ActivityStatus; progress?:number; ts:number; message?:string; payload?:Record<string,unknown> }
interface TraceSpan { spanId:string; parentSpanId?:string; runId:string; stepId?:string; toolCallId?:string; name:string; status:'ok'|'error'; startedAt:number; endedAt?:number; attrs?:Record<string,any> }
interface RunMetadata { runId:string; userId:string; workflowId:string; model:string; temperature?:number; top_p?:number; createdAt:number }
```

## Pages & Key Components
- `app/(root)/layout.tsx` — three‑pane shell (Resizable), dark theme.
- `app/page.tsx` — Chat Workbench.
- `app/dashboard/page.tsx` — Personal & workflow dashboards (default landing).
- `app/workflows/page.tsx` — Cards for “Web Research” and “Email Draft”.
- `app/knowledge/page.tsx` — Upload list, file drop, parse results.
- `app/settings/page.tsx` — Model/provider toggles (read‑only for now).
- `app/settings/admin/observability/page.tsx` — **Admin‑only** Run Inspector (list + filters + export).
- `app/settings/admin/observability/[runId]/page.tsx` — **Admin‑only** run details (timeline, spans, replay).
- `components/ChatComposer.tsx`, `ChatStream.tsx`, `ActivityFeed.tsx`, `RunsTray.tsx`, `RunSwitcher.tsx`, `WorkflowCard.tsx`, `PaneToggle.tsx`, `DashboardGrid.tsx`, `DashboardWidget.tsx`, `WidgetRegistry.ts`.
- Use shadcn **Card, Tabs, Badge, Progress, Tooltip, ScrollArea, Resizable, Toast**.

## Definition of Done (v0.1)
- Three‑pane responsive layout; Left/Right collapse with smooth motion.
- **Chat uses Vercel AI SDK v5** components/hooks; file upload enabled.
- **Dashboards** with ≥5 widgets; live updates from Activities; drag‑reorder + per‑user layout.
- **Concurrent Workflows:** Launch and monitor **3+ workflows in parallel**. UI shows separate run chips in a **Runs Tray** with live progress and *thinking labels*; users can switch focus and drill into step logs.
- **Agent orchestration:** Orchestrator + Sub‑Agents for both workflows; step events visible in Activities in near‑real time.
- **Web Research** and **Email Drafting** pipelines implemented (research has citations; email has Subject/Body + 3 variants and “Use my style”).
- **MemoryGraph** stub; uploads chunked & linked.
$1- **ChatGPT‑style ergonomics:** streaming with **Stop/Continue**, **Regenerate**, follow‑up suggestion chips, tidy tool/result cards with copy and **collapsible citations**.
$2

