# Research: AI Agent Pipelines in Workbench

## Decision Log

### 1. Vercel AI SDK v5 Integration Pattern
- **Decision**: Use `useChat` on the client with server-side streaming route handlers following Vercel AI SDK v5 conventions (`streamText`, tool events) for both Web Research and Email Drafting flows.
- **Rationale**: Aligns with non-negotiable requirement to prioritize Vercel AI SDK v5 primitives; reduces custom streaming code and ensures compatibility with AI Elements components.
- **Alternatives Considered**: Custom SSE implementation (rejected: duplicates SDK features, higher maintenance); legacy AI SDK v4 patterns (rejected: incompatible with tool metadata requirements).

### 2. OpenAI Agents SDK Orchestrator Graph
- **Decision**: Model orchestrator as a directed graph where each workflow defines ordered sub-agent calls with tool metadata emitted via the Agents SDK tracing hooks.
- **Rationale**: Matches spec requirement for orchestrator and sub-agent separation; simplifies adding new workflows via registry.
- **Alternatives Considered**: Imperative async pipeline without Agents SDK (rejected: violates directive to use Agents SDK).

### 3. Scheduler Concurrency Strategy
- **Decision**: Implement in-memory queue with max 5 concurrent runs per user; FIFO per-user; global fairness via round-robin scheduling across tenants.
- **Rationale**: Satisfies clarified limit (5 by default) while preventing starvation; in-memory acceptable for v0.1.
- **Alternatives Considered**: External queue (Redis) (rejected: scope for future persistence).

### 4. Run Trace Retention Policy
- **Decision**: Retain trace spans for 60 days with nightly purge job and manual purge endpoint (admin-only).
- **Rationale**: Aligns with clarification; simple retention reduces storage risk and privacy exposure.
- **Alternatives Considered**: Unlimited retention (rejected: privacy/storage); shorter 30-day retention (rejected: insufficient for quarterly audits).

### 5. Performance Baseline Targets
- **Decision**: Treat 1.5s p95 for initial plan message and <500ms average for activity updates as provisional targets pending load testing.
- **Rationale**: Provides measurable goals for Phase 2 planning; derived from Vercel guidance on chat responsiveness.
- **Alternatives Considered**: No targets (rejected: testing gap); aggressive 500ms p95 (rejected: unrealistic for multi-tool workflows).

### 6. Accessibility & Localization
- **Decision**: Ensure Runs Tray and Activity Feed emit ARIA live region updates, provide keyboard focus management, and default to English-only with structured text (future localization via i18n hooks).
- **Rationale**: Accessibility flagged as outstanding; ARIA live updates essential for streaming UI.
- **Alternatives Considered**: Defer accessibility (rejected: risks failing accessibility review).

### 7. Mock Provider Strategy
- **Decision**: Keep mock search/fetch providers but formalize interface boundaries so real connectors can be swapped with minimal change; document fallback behaviors in contracts.
- **Rationale**: Maintains v0.1 scope yet prepares for future integration.
- **Alternatives Considered**: Build live connectors now (rejected: out-of-scope).

## Outstanding Items
- Confirm scalability expectations (number of concurrent users) with stakeholders.
- Decide on automated purge scheduling mechanism (cron vs. serverless scheduler).
- Determine external observability export requirements (if traces need forwarding to external APM).

---

Generated on 2025-10-04.