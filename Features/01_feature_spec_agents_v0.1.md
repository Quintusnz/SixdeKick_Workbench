
# Feature Spec: Agent Framework, Orchestrator, and Functional Sub-Agents (v0.1)

**Goal:** Replace mock chat/tooling with a working **agent system** built on **OpenAI Agents SDK** and surfaced via **Vercel AI SDK v5**. Enable end-to-end runs for two pipelines (**Web Research** and **Email Drafting**) inside the existing Workbench, with real-time Activities, concurrency (multiple runs), and admin-only observability.

---

## 1) Scope

**In**
- Implement **Orchestrator Agent** and **Sub-Agents** using **OpenAI Agents SDK (TypeScript)**.
- Integrate with **Vercel AI SDK v5** for chat, streaming, tool calls, and file uploads.
- Replace placeholder/mock steps with real tool execution for:
  - **Web Research:** `Planner → Searcher (mock web) → Fetcher (mock) → Chunker → Synthesizer → Citer`.
  - **Email Drafting:** `IntentParser → StyleAdapter (uses MemoryGraph) → DraftWriter → Polisher → VariantGenerator`.
- **Activities** (SSE) + **Runs Tray** for concurrent runs.
- **Observability (admin-only)**: emit `TraceSpan`s and expose **Run Inspector**.
- **Registry** remains (load `hello-research` plugin).

**Out (future)**
- Real external search/fetch connectors, auth, provider swapping, sending emails.
- Persistent DBs (keep in-memory for v0.1).
- Voice.

---

## 2) Architecture Additions

```
server/
  agents/
    orchestrator.ts
    subagents/
      research/
        planner.ts
        searcher.ts       # uses mock SearchProvider
        fetcher.ts        # uses mock Fetcher
        chunker.ts
        synthesizer.ts
        citer.ts
      email/
        intent-parser.ts
        style-adapter.ts  # pulls writing style from MemoryGraph
        draft-writer.ts
        polisher.ts
        variant-generator.ts
    registry.ts           # Workflow Registry API (existing)
  runs/
    scheduler.ts          # concurrency, queueing, cancellation
  events/
    activities-stream.ts  # SSE multiplexer (per-run & aggregate)
  providers/
    llm.ts                # OpenAI wrapper (centralized)
    search.ts             # mock search provider
    fetcher.ts            # mock fetch
  memory/
    memory-graph.ts       # in-memory graph (unchanged)

app/api/
  chat/route.ts
  activities/stream/route.ts
  runs/[runId]/cancel/route.ts
  runs/route.ts           # admin list/read
```

**Key choices**
- **Vercel AI SDK v5 first**: `useChat()` + v5 route pattern for streaming + tool calls.
- **OpenAI Agents SDK**: each sub-agent is a tool; orchestrator composes a directed graph.
- **SSE** for Activities; **Zustand** for focused run, filters, tray state.
- In-memory stores for runs/events/traces; admin-only traces in Run Inspector.

---

## 3) Data Contracts (delta)

```ts
export type ActivityStatus = 'queued'|'running'|'blocked'|'done'|'error';

export interface ActivityEvent {
  runId: string;
  stepId: string;
  stepName: string;
  status: ActivityStatus;
  progress?: number; // 0..100
  ts: number;
  message?: string;
  payload?: Record<string, unknown>;
}

export interface ActivityStepLog {
  id: string;
  name: string;
  status: ActivityStatus;
  progress: number;
  startedAt: number;
  endedAt?: number;
  message?: string;
}

export interface ActivityRun {
  id: string;
  title: string;
  workflow: string; // 'research'|'email'|plugin id
  status: ActivityStatus;
  steps: ActivityStepLog[];
  createdAt: number;
  activeStepId?: string;
  priority?: 'low'|'normal'|'high';
}

export interface TraceSpan {
  spanId: string;
  parentSpanId?: string;
  runId: string;
  stepId?: string;
  toolCallId?: string;
  name: string; // e.g., 'Searcher.call'
  status: 'ok'|'error';
  startedAt: number;
  endedAt?: number;
  attrs?: Record<string, any>; // token counts, latency, model, etc.
}
```

---

## 4) Orchestrator

**Responsibilities**
- Classify intent (when workflow not specified), show brief **Plan**.
- Execute a **WorkflowDefinition** graph step-by-step.
- Emit **ActivityEvent**s and **TraceSpan**s.
- Retry transient failures (max 2), support **Cancel/Pause/Resume**.
- Return final aggregated result (citations or email variants) to Workbench.

**Algorithm (v0.1)**
1. Create `runId` & initialize steps as `queued`.
2. For each step (topological order):
   - Mark `running`, emit event + start span.
   - Call sub-agent tool with validated input.
   - Emit progress events as available.
   - On success: mark `done`, close span, route outputs to next steps.
   - On error: retry (N=2); otherwise mark `error` and end run.
3. Aggregate outputs → final message payload → return to chat.

**Skeleton**
```ts
// server/agents/orchestrator.ts
import { z } from 'zod';
import { emitEvent, beginSpan, endSpan } from '../events/emit';
import { tools } from './subagents/register';
import { getWorkflowDef } from './registry';

export interface RunInput { workflowId?: string; intent?: string; inputs?: Record<string, any>; userId: string; }

export async function runWorkflow(runId: string, input: RunInput) {
  const wf = getWorkflowDef(input.workflowId ?? classify(input.intent!));
  const ctx = { runId, userId: input.userId, data: { ...input.inputs } };

  for (const step of wf.steps) {
    emitEvent.activity({ runId, stepId: step.id, stepName: step.agent, status: 'running', ts: Date.now(), progress: 0 });
    const span = beginSpan({ runId, stepId: step.id, name: `${step.agent}.call` });
    try {
      const tool = tools[step.agent];
      const validated = z.any().parse(ctx.data); // replace with per-step zod
      const out = await tool.call(validated, { stream: emitEvent.progress(runId, step.id) });
      ctx.data = { ...ctx.data, ...out };
      emitEvent.activity({ runId, stepId: step.id, stepName: step.agent, status: 'done', ts: Date.now(), progress: 100 });
      endSpan(span, { status: 'ok' });
    } catch (e:any) {
      endSpan(span, { status: 'error', attrs: { error: String(e?.message ?? e) } });
      emitEvent.activity({ runId, stepId: step.id, stepName: step.agent, status: 'error', ts: Date.now(), message: String(e?.message ?? e) });
      throw e;
    }
  }
  return ctx.data;
}

function classify(intent: string): string {
  if (/email|reply|respond/i.test(intent)) return 'email';
  return 'research';
}
```

---

## 5) Sub-Agents (OpenAI Agents SDK)

**Example: Research Planner**
```ts
// server/agents/subagents/research/planner.ts
import { z } from 'zod';
import { tool } from '@openai/agents';

export const planner = tool({
  name: 'Planner',
  description: 'Create a short plan (3–5 search queries) from a topic',
  input_schema: z.object({ topic: z.string().min(3) }),
  async *call({ topic }, { stream }) {
    const plan = [
      { q: `${topic} overview` },
      { q: `${topic} latest developments 2025` },
      { q: `${topic} sources site:.gov OR site:.edu` },
    ];
    stream.event('plan', { plan });
    return { plan };
  }
});
```

**Example: Email Draft Writer**
```ts
// server/agents/subagents/email/draft-writer.ts
import { z } from 'zod';
import { tool } from '@openai/agents';
import { openai } from '../../providers/llm';

export const draftWriter = tool({
  name: 'DraftWriter',
  description: 'Draft email subject/body from intent+tone(+style)',
  input_schema: z.object({
    intent: z.string(),
    tone: z.string().default('professional'),
    styleSample: z.string().optional()
  }),
  async *call({ intent, tone, styleSample }, { stream }) {
    const prompt = `Write a ${tone} email. Intent: ${intent}. ${styleSample ? `Use this style:\n${styleSample}` : ''}`;
    const { text } = await openai.complete({ prompt, system: 'You are an email assistant.' });
    stream.event('draft_progress', { chars: text.length });
    return {
      email: {
        subject: text.split('\n')[0]?.slice(0, 120) ?? 'Subject',
        body: text
      }
    };
  }
});
```

**Register tools**
```ts
// server/agents/subagents/register.ts
import { planner } from './research/planner';
import { draftWriter } from './email/draft-writer';
// import the rest…
export const tools = {
  Planner: planner,
  DraftWriter: draftWriter,
  // Searcher, Fetcher, Chunker, Synthesizer, Citer, IntentParser, StyleAdapter, Polisher, VariantGenerator…
};
```

---

## 6) Workbench Integration (Vercel AI SDK v5)

**Chat route** (`app/api/chat/route.ts`)
- Use v5 route pattern. When a workflow is triggered (by user or Quick Action):
  - Allocate `runId`
  - Call `runWorkflow()`
  - **Stream**: brief **Plan**, **Run chip** link (Runs Tray), **final** asset (email/research brief)

**Client Workbench** (`app/page.tsx`)
- `useChat()` for messages; wire **Stop / Continue / Regenerate**.
- On run start, push a **RunSummary** to **Runs Tray** (from aggregate SSE).
- Clicking a chip focuses its **ActivityFeed** and scrolls chat to latest output.

---

## 7) Activities & SSE

**SSE route** (`app/api/activities/stream/route.ts`)
- `?runId=<id>` and `?aggregate=true`
- Emits `ActivityEvent` JSON lines

**Client**
- `ActivityFeed` listens to focused `runId`
- `RunsTray` subscribes to aggregate feed to render concurrent runs

---

## 8) Concurrency & Scheduler

**scheduler.ts**
- Enforce `SIDEKICK_MAX_CONCURRENCY` (default 3) per user/tenant
- Overflow → `queued` with ETA
- Support **Cancel/Pause/Resume** (cooperative tokens; sub-agents check `isCancelled()`)

---

## 9) Observability (Admin-only)

- Emit `TraceSpan` **before/after** each tool/provider call.
- **Run Inspector** uses `/api/runs` and `/api/runs/:runId`.
- Guard with `SIDEKICK_OBSERVABILITY_ENABLED` + RBAC via `SIDEKICK_ADMIN_EMAILS`.

---

## 10) Configuration

```
OPENAI_API_KEY=...
SIDEKICK_MAX_CONCURRENCY=3
SIDEKICK_RUN_TIMEOUT_MS=180000
SIDEKICK_QUEUE_POLL_MS=750
SIDEKICK_OBSERVABILITY_ENABLED=true
SIDEKICK_ADMIN_EMAILS=alice@acme.com,bob@acme.com
SIDEKICK_LOG_LEVEL=info
SIDEKICK_TRACE_SAMPLING=0.1
SIDEKICK_REDACTION_RULES={"mask":["email","phone"]}
```

---

## 11) Migration Steps (mock → agents)

1. Wire AI SDK v5 chat route to **orchestrator** (replace mock handlers).  
2. Introduce **scheduler** and **SSE** integration in ActivityFeed + Runs Tray.  
3. Replace mock progress with `ActivityEvent` from sub-agents (via `stream.event`).  
4. Swap placeholder answers with orchestrator outputs (email/research).  
5. Enable **Stop/Continue/Regenerate** (Stop cancels current run; Regenerate restarts entry step).  
6. Move observability to **Settings → Admin**; gate with RBAC.

---

## 12) Testing

- **Unit:** sub-agent tools; orchestrator step transitions; scheduler edges.  
- **Integration:** end-to-end research + email runs; assert ordered events & final assets.  
- **UI:** streaming controls; Runs Tray chips; ActivityFeed drill-down; RBAC for Inspector.  
- **Fixtures:** mock search/fetch; sample emails for style.

---

## 13) Acceptance Criteria

- From Workbench, user can kick off **3+ runs concurrently**; Runs Tray shows chips with progress + “thinking” labels.  
- **Web Research** returns a synthesized brief **with citations**; **Email Draft** returns **Subject + Body + 3 variants** honoring “Use my style” when examples uploaded.  
- Activities show accurate step progress; clicking a step jumps to related chat output.  
- **Stop/Cancel/Resume/Retry step** controls function.  
- Admin can open **Run Inspector** and view spans, redacted I/O, and **Replay** a run.  
- All AI interactions use **Vercel AI SDK v5** + **OpenAI Agents SDK** (no custom streaming primitives).

---

## 14) Risks & Mitigations

- **Streaming bugs** → rely on AI SDK v5 helpers; retry on network edges.  
- **Run starvation** → fair per-user queue; tunable max concurrency.  
- **Flaky tools** → standardized error/backoff; clear Activity messages.  
- **PII leakage** → redaction on trace persist/export; RBAC-gated Inspector.
