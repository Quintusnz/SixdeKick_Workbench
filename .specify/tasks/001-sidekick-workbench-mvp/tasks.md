# Tasks: SideKick Workbench MVP

**Input**: Design documents from `/specs/001-sidekick-workbench-mvp/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Phase 3.1: Setup
- [ ] T001 Scaffold Next.js 14 App Router project in repo root and align folder structure with plan (`app/`, `components/`, `server/`, `models/`, `plugins/`, `docs/`).
- [ ] T002 Install runtime dependencies (shadcn/ui, lucide-react, framer-motion, recharts, zustand, zod, ai, @openai/agents) and ensure package manager scripts match plan.
- [ ] T003 [P] Configure linting/formatting (ESLint, Prettier) and extend rules for TypeScript, Tailwind, shadcn components (`.eslintrc.cjs`, `.prettierrc`).
- [ ] T004 [P] Set up Vitest with JS DOM environment and testing-library utilities (`vitest.config.ts`, `tests/setup.ts`).
- [ ] T005 Define environment variable schema with zod and document required values in `docs/configuration.md`.

## Phase 3.2: Tests First (TDD) — MUST COMPLETE BEFORE 3.3
- [ ] T006 Contract test for chat streaming route in `tests/contract/api-chat.spec.ts` (token streaming, Stop/Continue events).
- [ ] T007 [P] Contract test for activities SSE aggregate stream in `tests/contract/api-activities-stream.spec.ts` (multi-run multiplexing).
- [ ] T008 [P] Contract test for uploads endpoint in `tests/contract/api-uploads.spec.ts` (parsing and memory graph linkage).
- [ ] T009 Integration test for orchestrator classification-to-plan flow in `tests/integration/orchestrator-plan.spec.ts` (plan preview, confirmation gating execution).
- [ ] T010 [P] Integration test for run scheduler concurrency limits in `tests/integration/run-scheduler.spec.ts` (queueing, ETA, cancellation).
- [ ] T011 [P] Integration test for dashboard widget live updates in `tests/integration/dashboard-widgets.spec.ts` (Runs Tray and widgets reacting to events).
- [ ] T012 UI test for chat ergonomics in `tests/ui/chat-ergonomics.spec.tsx` (follow-up chips, keyboard shortcuts, citation toggles).

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T013 Build three-pane shell with collapsible navigation/activities panes, dark theme, and keyboard navigation in `app/(root)/layout.tsx` and supporting styles.
- [ ] T014 Implement chat workbench page at `app/page.tsx` using Vercel AI SDK v5 (`useChat`) with Stop/Continue/Regenerate controls, follow-up chips, and message hygiene.
- [ ] T015 Wire quick actions and file uploads in `components/ChatComposer.tsx` leveraging shadcn/ui primitives and AI SDK attachments.
- [ ] T016 Create message rendering pipeline in `components/ChatStream.tsx` with Markdown, code copy buttons, tool result cards, and collapsible citations.
- [ ] T017 Implement orchestrator agent graph in `server/agents/orchestrator.ts` with workflow classification, plan emission, retries, and Activity/Trace events.
- [ ] T018 Implement Web Research sub-agents in `server/agents/subagents/research/` (planner, searcher, fetcher, chunker, synthesizer, citer) respecting provider abstractions.
- [ ] T019 Implement Email Drafting sub-agents in `server/agents/subagents/email/` (intent parser, style adapter, draft writer, polisher, variant generator).
- [ ] T020 Build run scheduler and in-memory stores in `server/runs/scheduler.ts` and `server/runs/store.ts` with concurrency enforcement and cancellation tokens.
- [ ] T021 Implement Activities SSE broadcasters in `server/events/activities-stream.ts` with per-run and aggregate channels.
- [ ] T022 Create Runs Tray and Activity feed UI (`components/RunsTray.tsx`, `components/ActivityFeed.tsx`, `components/RunSwitcher.tsx`) with progress rings and thinking labels.
- [ ] T023 Implement dashboards view at `app/dashboard/page.tsx` with draggable grid (`components/DashboardGrid.tsx`, `DashboardWidget.tsx`) and Recharts-powered widgets.
- [ ] T024 Build knowledge uploads page at `app/knowledge/page.tsx` with upload dropzone, parsing feedback, and memory node listing.
- [ ] T025 Implement MemoryGraph stub in `server/memory/memory-graph.ts` including node/edge APIs and style preference retrieval.
- [ ] T026 Implement uploads API route `app/api/uploads/route.ts` to parse documents, chunk content, and register memory relationships.
- [ ] T027 Implement chat API route `app/api/chat/route.ts` orchestrating workflows via Vercel AI SDK with tool call handling.
- [ ] T028 Implement activities stream route `app/api/activities/stream/route.ts` exposing SSE endpoints (run-specific and aggregate multiplexing).
- [ ] T029 Implement runs admin APIs `app/api/runs/[runId]/route.ts` and `app/api/runs/route.ts` for observability listings, detail retrieval, and cancellation.
- [ ] T030 Deliver admin observability UI at `app/settings/admin/observability/page.tsx` and `app/settings/admin/observability/[runId]/page.tsx` with RBAC gating, filters, export, and timeline.
- [ ] T031 Implement Workflow Registry in `server/agents/registry.ts` and plugin loader reading `/plugins/**/manifest.json`, surfacing entries in `app/workflows/page.tsx`.
- [ ] T032 Document extensibility and observability guides in `docs/EXTENSIBILITY.md`, `docs/OBSERVABILITY.md`, and author three journey walkthroughs in `docs/journeys/`.

## Phase 3.4: Integration
- [ ] T033 Connect provider abstractions (`server/providers/llm.ts`, `embed.ts`, `search.ts`, `fetcher.ts`) with environment-driven configuration and fallbacks.
- [ ] T034 Integrate MemoryGraph style preferences with email drafting workflow to honor "Use my style" toggle.
- [ ] T035 Implement RBAC guard using `SIDEKICK_ADMIN_EMAILS` for admin routes and UI components.
- [ ] T036 Add run/event persistence hooks for optional SQLite backing in `server/runs/persistence.ts` (toggleable) while defaulting to in-memory.
- [ ] T037 Add PII redaction middleware referenced by `SIDEKICK_REDACTION_RULES` before logging or exporting traces.
- [ ] T038 Wire observability trace capture (`models/trace.ts`, `server/events/trace-recorder.ts`) to orchestrator spans and admin UI.

## Phase 3.5: Polish
- [ ] T039 [P] Write unit tests for MemoryGraph operations in `tests/unit/memory-graph.spec.ts`.
- [ ] T040 [P] Write unit tests for run scheduler edge cases in `tests/unit/run-scheduler.spec.ts`.
- [ ] T041 [P] Write unit tests for workflow registry loading in `tests/unit/workflow-registry.spec.ts`.
- [ ] T042 Conduct performance profiling for streaming/chat round trips and document findings in `docs/performance.md` with target latencies.
- [ ] T043 [P] Update `README.md` with setup instructions, architecture diagram, and "Vercel AI SDK v5 first" policy reminder.
- [ ] T044 Execute manual usability walkthroughs recorded in `docs/manual-testing.md` (pane collapsing, multi-run monitoring, admin drill-down).
- [ ] T045 Final lint, type check, and test run (`npm run lint`, `npm run test`, `npm run build`) with artifacts captured in `docs/release-notes/v0.1.md`.

## Dependencies
- T001 -> T002 -> (T003, T004) -> T005.
- Tests (T006–T012) must run and fail before starting implementation tasks (T013+).
- T013 blocks T014 and T022 (shell before chat and tray).
- T017 depends on tests T009/T010; it blocks T018, T019, T027, T031.
- T018 and T019 depend on T017; T018 blocks T026 and contributes to T027; T019 blocks T034.
- T020 depends on T010; blocks T021, T022, T023, T038.
- T021 must precede T028 and T022.
- T023 requires T020 and T021.
- T024/T026 depend on T008 and T025.
- T030 depends on T029 and T035.
- Integration tasks T033–T038 depend on relevant core implementations (providers, memory, orchestrator, observability).
- Polish tasks (T039–T045) depend on full core and integration completion.

## Parallel Execution Examples
```
# After T005 completes and before implementation work begins
Launch in parallel:
- T006 Contract test for /api/chat
- T007 Contract test for activities stream
- T008 Contract test for uploads
- T009 Integration test orchestrator plan flow
- T010 Integration test run scheduler
- T011 Integration test dashboard widgets
- T012 UI test chat ergonomics

# During Polish phase
Run together once dependencies met:
- T039 Unit tests MemoryGraph
- T040 Unit tests Run Scheduler
- T041 Unit tests Workflow Registry
- T043 Update README
```

## Validation Checklist
- [x] All contracts have corresponding tests
- [x] All entities have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
