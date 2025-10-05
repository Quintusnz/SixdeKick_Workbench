# Tasks: AI Agent Pipelines in Workbench

**Input**: Design documents from `/specs/001-build-the-feature/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
2. Load supporting design docs (data-model, contracts, research, quickstart)
3. Generate ordered task list (Setup ? Tests ? Core ? Integration ? Polish)
4. Apply parallel markers [P] only when tasks touch different files and have no dependencies
5. Validate coverage (all contracts, entities, endpoints, user stories)
6. Write tasks to specs/001-build-the-feature/tasks.md
```

## Phase 3.1: Setup
- [ ] T001 Audit `package.json` and add required dependencies (OpenAI Agents SDK, Vercel AI SDK v5, SSE helper utilities) with matching TypeScript types.
- [ ] T002 Update `.env.example` and `docs/configuration.md` with `SIDEKICK_MAX_CONCURRENCY`, `SIDEKICK_TRACE_RETENTION_DAYS`, and admin RBAC guidance.
- [ ] T003 Configure Vitest helpers for Next.js route + SSE testing in `tests/setup/api-test-utils.ts`.

## Phase 3.2: Tests First (TDD) — MUST COMPLETE BEFORE 3.3
- [ ] T004 [P] Write contract test for POST `/api/chat` in `tests/contract/chat.post.spec.ts` covering streaming metadata + runId.
- [ ] T005 [P] Write contract test for GET `/api/activities/stream` in `tests/contract/activities.stream.spec.ts` validating event payload shape and heartbeats.
- [ ] T006 [P] Write contract test for GET `/api/runs` in `tests/contract/runs.list.spec.ts` asserting admin RBAC and retention fields.
- [ ] T007 [P] Write contract test for GET `/api/runs/[runId]` in `tests/contract/runs.detail.spec.ts` covering trace redaction and 410 expiry.
- [ ] T008 [P] Write contract test for POST `/api/runs/[runId]/cancel` in `tests/contract/runs.cancel.spec.ts` verifying owner/Admin access and conflict states.
- [ ] T009 [P] Create unit tests for scheduler concurrency tokens in `tests/unit/scheduler/scheduler.spec.ts` covering 5-run limit and queue order.
- [ ] T010 [P] Create unit tests for orchestrator graph transitions in `tests/unit/agents/orchestrator.spec.ts` ensuring correct sub-agent sequencing and error propagation.
- [ ] T011 [P] Add integration test for Web Research workflow in `tests/integration/web-research-run.spec.ts` validating citations and streaming plan latency budget.
- [ ] T012 [P] Add integration test for Email Drafting workflow in `tests/integration/email-drafting-run.spec.ts` checking variants + tone adherence.
- [ ] T013 [P] Add integration test for run queue behavior in `tests/integration/run-queue.spec.ts` verifying queue messaging when >5 concurrent runs.
- [ ] T014 [P] Add integration test for cancel/pause/resume flows in `tests/integration/run-cancel.spec.ts` covering activity updates and restart semantics.

## Phase 3.3: Core Implementation
- [ ] T015 [P] Define `ActivityRun`, `ActivityStep`, and `ActivityEvent` types plus validation helpers in `src/types/activities.ts`.
- [ ] T016 [P] Define `RunOutputPackage` variants and support structs in `src/types/run-output.ts`.
- [ ] T017 [P] Define `TraceRecord` types, span status enums, and redaction flags in `src/types/traces.ts`.
- [ ] T018 [P] Define `SchedulerTicket` types and queue metadata in `src/types/scheduler.ts`.
- [ ] T019 Implement in-memory activity store with CRUD + retention metadata in `src/lib/activity-store.ts`.
- [ ] T020 Implement max-concurrency scheduler with round-robin fairness and cancellation tokens in `src/runs/scheduler.ts`.
- [ ] T021 Implement activities SSE broadcaster (aggregate + per-run) in `src/events/activities-stream.ts` using store + scheduler signals.
- [ ] T022 Implement OpenAI provider wrapper with tracing hooks in `src/providers/llm.ts`.
- [ ] T023 [P] Implement mock search provider contract in `src/providers/search.ts` emitting deterministic SERP fixtures.
- [ ] T024 [P] Implement mock fetch provider contract in `src/providers/fetcher.ts` returning article excerpts for synthesizer.
- [ ] T025 [P] Implement research planner sub-agent in `src/agents/subagents/research/planner.ts` (outline generation + trace spans).
- [ ] T026 [P] Implement research searcher sub-agent in `src/agents/subagents/research/searcher.ts` integrating mock search provider.
- [ ] T027 [P] Implement research fetcher sub-agent in `src/agents/subagents/research/fetcher.ts` fetching top sources.
- [ ] T028 [P] Implement research chunker sub-agent in `src/agents/subagents/research/chunker.ts` preparing summaries for synthesis.
- [ ] T029 [P] Implement research synthesizer sub-agent in `src/agents/subagents/research/synthesizer.ts` producing key findings.
- [ ] T030 [P] Implement research citer sub-agent in `src/agents/subagents/research/citer.ts` generating citation payloads.
- [ ] T031 [P] Implement email intent parser sub-agent in `src/agents/subagents/email/intent-parser.ts` extracting intent + tone.
- [ ] T032 [P] Implement email style adapter sub-agent in `src/agents/subagents/email/style-adapter.ts` pulling MemoryGraph styles.
- [ ] T033 [P] Implement email draft writer sub-agent in `src/agents/subagents/email/draft-writer.ts` with streaming progress events.
- [ ] T034 [P] Implement email polisher sub-agent in `src/agents/subagents/email/polisher.ts` refining drafts.
- [ ] T035 [P] Implement email variant generator sub-agent in `src/agents/subagents/email/variant-generator.ts` producing three alternatives.
- [ ] T036 Implement orchestrator in `src/agents/orchestrator.ts` wiring workflow graphs, trace spans, and cancellation hooks.
- [ ] T037 Implement workflow registry + plugin registration in `src/agents/registry.ts` exposing research/email entries.
- [ ] T038 Implement POST `/api/chat` handler in `app/api/chat/route.ts` using Vercel AI SDK v5 `streamText`, orchestrator, and run allocation.
- [ ] T039 Implement GET `/api/activities/stream` handler in `app/api/activities/stream/route.ts` piping SSE broadcaster with filters.
- [ ] T040 Implement GET `/api/runs` handler in `app/api/runs/route.ts` with Admin RBAC and retention metadata.
- [ ] T041 Implement GET `/api/runs/[runId]` handler in `app/api/runs/[runId]/route.ts` returning run, steps, traces with redaction.
- [ ] T042 Implement POST `/api/runs/[runId]/cancel` handler in `app/api/runs/[runId]/cancel/route.ts` enforcing owner/Admin checks and scheduler cancellation.
- [ ] T043 Implement Workbench page wiring `useChat` + run initiation controls in `app/workbench/page.tsx`.
- [ ] T044 Implement Activity Feed component streaming focused run events in `app/workbench/components/activity-feed.tsx` with ARIA live regions.
- [ ] T045 Implement Runs Tray component subscribing to aggregate SSE feed in `app/workbench/components/runs-tray.tsx` with queue indicators.
- [ ] T046 Implement Run Inspector component in `app/workbench/components/run-inspector.tsx` honoring Admin gating and trace viewer.
- [ ] T047 Implement client-side activity store hook syncing SSE events in `src/lib/use-activity-store.ts` (Zustand) shared by Workbench components.
- [ ] T048 Implement nightly purge job stub enforcing 60-day trace retention in `src/runs/purge-traces.ts` (exported for cron/serverless).

## Phase 3.4: Integration & Observability
- [ ] T049 Wire orchestrator/sub-agents to emit `TraceRecord` spans and ActivityEvents in `src/agents/orchestrator.ts` and sub-agent files.
- [ ] T050 Integrate scheduler + activity store into API routes and Workbench store in `src/lib/activity-store.ts` ensuring consistency between server and client stores.
- [ ] T051 Add RBAC guard middleware for Admin-only endpoints in `src/lib/auth/rbac.ts` and apply to runs routes.
- [ ] T052 Instrument logging/metrics for run lifecycle in `src/events/activities-stream.ts` and `src/runs/scheduler.ts` (info, warnings, errors).

## Phase 3.5: Polish & Validation
- [ ] T053 [P] Add unit tests for providers and sub-agents in `tests/unit/agents/providers.spec.ts` covering error handling.
- [ ] T054 [P] Add Playwright smoke test for Workbench streaming UI in `tests/e2e/workbench-stream.spec.ts` (optional skip in CI tag).
- [ ] T055 [P] Update `quickstart.md` and README with manual verification checklist + purge scheduling instructions.
- [ ] T056 Run full QA pass (lint, unit, integration, e2e) and capture artifacts for release notes.

## Dependencies
- T001 ? T002 (env doc changes rely on confirmed deps)
- T002 ? T004-T014 (tests read env defaults)
- T003 ? T004-T014 (shared Vitest helpers)
- Tests T004-T014 must complete (and fail) before implementation tasks T015+.
- T015-T018 supply types required by T019-T024.
- T019-T021 must finish before scheduler + SSE integration tasks T038-T041.
- Sub-agent tasks T025-T035 must finish before orchestrator T036.
- Orchestrator (T036) and registry (T037) must complete before API route tasks T038-T042.
- API route tasks T038-T042 must complete before UI tasks T043-T047.
- Purge job T048 depends on trace types T017 and store T019.
- Integration tasks T049-T052 depend on orchestrator, scheduler, and routes.
- Polish tasks (T053-T056) run after all previous implementation tasks.

## Parallel Execution Examples
```
# Launch contract + integration tests together once setup is ready:
task.run "T004"
task.run "T005"
task.run "T006"
task.run "T007"
task.run "T008"
task.run "T011"
task.run "T012"
task.run "T013"
task.run "T014"

# Implement independent sub-agents in parallel after scheduler/store exist:
task.run "T025"
task.run "T026"
task.run "T027"
task.run "T028"
task.run "T029"
task.run "T030"
task.run "T031"
task.run "T032"
task.run "T033"
task.run "T034"
task.run "T035"

# Polish tasks that can run concurrently near the end:
task.run "T053"
task.run "T054"
task.run "T055"
```

## Validation Checklist
- [x] All contracts mapped to contract tests and endpoint implementations
- [x] All entities from data-model have model tasks
- [x] User stories mapped to integration tests
- [x] Tests precede implementation tasks
- [x] Parallel tasks operate on distinct files
- [x] Manual verification + documentation updates captured

---
Generated on 2025-10-04.