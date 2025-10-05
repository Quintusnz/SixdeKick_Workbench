# Implementation Plan: AI Agent Pipelines in Workbench

**Branch**: `[001-build-the-feature]` | **Date**: 2025-10-04 | **Spec**: `specs/001-build-the-feature/spec.md`
**Input**: Feature specification from `/specs/001-build-the-feature/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   -> If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   -> Detect Project Type from file system structure or context (web=frontend+backend, mobile=app+api)
   -> Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   -> If violations exist: Document in Complexity Tracking
   -> If no justification possible: ERROR "Simplify approach first"
   -> Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 -> research.md
   -> If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 -> contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code, or `AGENTS.md` for all other agents).
7. Re-evaluate Constitution Check section
   -> If new violations: Refactor design, return to Phase 1
   -> Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 -> Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
The Workbench will move from mock demos to production-ready AI workflows. Users can launch Web Research and Email Drafting pipelines, observe real-time Activities and Runs Tray updates, and receive final briefs or email packages. Under the hood an OpenAI Agents SDK orchestrator coordinates specialized sub-agents, while the Vercel AI SDK v5 handles chat streaming, tool calls, and UI state. Admins with the workspace Admin role gain access to the Run Inspector with 60-day trace retention.

## Technical Context
**Language/Version**: TypeScript (Node 18+), Next.js 14 App Router  
**Primary Dependencies**: OpenAI Agents SDK, Vercel AI SDK v5, Next.js, Zustand store, in-memory scheduler, mock Search/Fetch providers  
**Storage**: In-memory data stores (runs, activities, traces) with optional persistence stubs  
**Testing**: Vitest (unit + integration), Playwright or React Testing Library for streaming UI (confirm during tasks)  
**Target Platform**: Web application (Next.js frontend + Node serverless functions)  
**Project Type**: web  
**Performance Goals**: 1.5s p95 for first assistant plan message; <500ms average between activity updates  
**Constraints**: Default max 5 concurrent runs per user; Run Inspector RBAC via Admin role; run trace retention 60 days; nightly purge required  
**Scale/Scope**: Pilot release targeting up to 100 concurrent users with Runs Tray monitoring

## Constitution Check
Constitution document contains placeholders and no enforceable principles. Flag with governance to supply real guidance; proceed with best practices (no conflicts detected).

## Project Structure

### Documentation (this feature)
```
specs/001-build-the-feature/
  plan.md              # This file (/plan command output)
  research.md          # Phase 0 output (/plan command)
  data-model.md        # Phase 1 output (/plan command)
  quickstart.md        # Phase 1 output (/plan command)
  contracts/           # Phase 1 output (/plan command)
    README.md          # API/streaming contracts for agents feature
  tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
src/
  agents/
    orchestrator.ts
    subagents/
      research/
        planner.ts
        searcher.ts
        fetcher.ts
        chunker.ts
        synthesizer.ts
        citer.ts
      email/
        intent-parser.ts
        style-adapter.ts
        draft-writer.ts
        polisher.ts
        variant-generator.ts
  runs/
    scheduler.ts
  events/
    activities-stream.ts
  providers/
    llm.ts
    search.ts
    fetcher.ts
  memory/
    memory-graph.ts
  registry.ts
  lib/
    activity-store.ts

app/
  api/
    chat/route.ts
    activities/stream/route.ts
    runs/route.ts
    runs/[runId]/cancel/route.ts

app/
  workbench/
    components/
      activity-feed.tsx
      runs-tray.tsx
      run-inspector.tsx
    page.tsx

tests/
  unit/
    agents/
    scheduler/
    providers/
  integration/
    web-research-run.spec.ts
    email-drafting-run.spec.ts
```

**Structure Decision**: Use single web project (Next.js monorepo). Server functionality resides under `src/` modules consumed by Next.js route handlers in `app/api`. Client components in `app/workbench` reuse shared stores in `src/lib`.

## Phase 0: Outline & Research
1. **Resolved unknowns**: Performance targets (1.5s p95), scalability baseline (100 concurrent users), accessibility (ARIA live regions), retention policy (60 days), mock provider swap strategy.
2. **Key research activities**:
   - Evaluated Vercel AI SDK v5 streaming patterns with stateful tool calls.
   - Confirmed OpenAI Agents SDK orchestrator graph best practices.
   - Selected in-memory scheduler pattern supporting max 5 concurrent runs per user.
   - Established latency benchmarks for chat streaming and activity updates.
   - Documented accessibility guidance for Runs Tray and Activity Feed ARIA updates.
   - Formalized mock provider swap approach for future connectors.
3. **Research output**: `specs/001-build-the-feature/research.md` summarizing decisions, rationale, alternatives.

## Phase 1: Design & Contracts
1. **Data model**: Capture ActivityRun, ActivityStep, RunOutputPackage, TraceRecord, UserContext, ActivityEvent.
2. **Contracts**: Define HTTP endpoints and SSE streams (chat POST `/api/chat`, SSE `/api/activities/stream`, REST `/api/runs`, POST `/api/runs/{id}/cancel`). Include payload schemas, status codes, RBAC notes.
3. **Tests**: Outline contract test stubs referencing Vitest harness for handlers and integration tests for pipelines.
4. **Quickstart**: Provide environment prep, key commands, smoke test instructions (start dev server, run vitest focus suites, open SSE stream).
5. **Agent context**: After docs generation, run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType codex` to log new dependencies.

## Phase 2: Task Planning Approach
**Task Generation Strategy**:
- Use Phase 1 documents to enumerate tasks (models, orchestrator wiring, UI enhancements, tests).
- Prioritize tests-first (contract/unit) before implementation.
- Mark parallelizable efforts such as sub-agent implementations per workflow and UI polish individually.

**Ordering Strategy**:
1. Establish infrastructure (data stores, scheduler, SSE) and contract tests.
2. Implement orchestrator + sub-agents per workflow.
3. Wire API routes and Vercel AI SDK chat flow.
4. Integrate client UI components with Activities and Runs Tray.
5. Harden admin Run Inspector and RBAC.

**Estimated Output**: 28-32 tasks covering tests, implementation, observability, QA.

## Phase 3+: Future Implementation
Beyond /plan scope; follow tasks for build, then validation with automated and manual checks.

## Complexity Tracking
*No constitution violations detected (document is placeholder).*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|

## Progress Tracking
**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [ ] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [ ] Complexity deviations documented

---
*Based on Constitution v2.1.1 - governance document currently placeholder; update pending.*