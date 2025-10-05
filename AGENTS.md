# Repository Guidelines

## Project Structure & Module Organization
This repository starts lean so new modules stay purposeful. Place runtime code under `src/feature-name/`, with entry points consolidated in `src/index.ts`. Shared helpers live in `src/lib/`, and cross-cutting types in `src/types/`. Feature fixtures or mock data belong in `tests/__fixtures__/feature-name/`. Keep generated artifacts out of source control; send them to `dist/` or a temporary folder referenced in `.gitignore`.

## Build, Test, and Development Commands
- `npm install` � install workspace dependencies after cloning or pulling a branch with new packages.
- `npm run dev` � start the local development server with live reload; prefer this while iterating on modules.
- `npm run build` � produce an optimized bundle into `dist/`; run before publishing or cutting a release.
- `npm test` � execute the automated test suite once; combine with `npm test -- --watch` for tight loops.
- `npm run lint` � enforce formatting and static-analysis rules; pair with `npm run lint -- --fix` once work passes review.

## Coding Style & Naming Conventions
Default to TypeScript with two-space indentation and trailing commas for multi-line literals. Use camelCase for variables and functions, PascalCase for exported classes and React-style components, and SCREAMING_SNAKE_CASE for environment constants. Prefer descriptive directory names (`src/auth/`, `src/payments/`) and keep filenames lowercase with dashes (`user-service.ts`). Prettier and ESLint configurations should remain canonical; do not override them per-file without discussion.

## Testing Guidelines
Vitest drives the unit test layer; mirror the source tree under `tests/feature-name.spec.ts`. Aim for 80% line coverage on new code and justify shortfalls in the pull request. When integration setup is required, group scenarios under `tests/integration/` and tag them with `@integration` so they can be filtered (`npm test -- --runTestsByPath tests/integration`). Keep mocks in `tests/__mocks__` and reset state after each spec to preserve isolation.

## Commit & Pull Request Guidelines
Follow Conventional Commits (`feat: add billing webhook`, `fix: guard null customer id`). Branch names should read `type/issue-id-short-summary` (for example, `feat/123-auth-handshake`). Every pull request needs: a concise summary, screenshots or terminal output when UI or CLI changes, linked issues, and a test plan that lists commands run locally. Request at least one review, wait for CI to finish, and squash merge with a clear final message.

## Security & Configuration Tips
Store secrets in `.env.local`; never commit them. If a variable is required, document it in `docs/configuration.md` and provide a safe default in `.env.example`. Review dependencies after each build by running `npm audit` and address high-severity alerts before merging. When adding third-party services, capture API scopes and rotation cadence in the pull request description so future contributors can audit access quickly.


## Vercel AI SDK v5 first (non-negotiable)

- Use Vercel AI SDK v5 for all chat state, streaming, and Assistant UI integration. Don’t re-invent chat or streaming primitives—only wrap with shadcn/ui for styling/layout. 
- Prefer AI SDK UI patterns (e.g., useChat and UIMessage streams) for production; streamUI (RSC) is experimental—use only if there’s a strong server-rendering case. 
- When you need prebuilt, shadcn-styled chat/message components, install AI Elements (the official AI component registry built on shadcn/ui) and integrate with the AI SDK. 
- v5 introduces customizable UIMessage types for end-to-end type safety; use that to carry tool metadata, citations, and activity IDs. 
Policy: If the AI SDK v5 (or AI Elements) provides a component or hook, use it. Only write custom components when there is no equivalent.

## OpenAI Agents SDK for orchestration

- All workflows are agent graphs: one Orchestrator Agent dispatches Sub-Agents (Planner, Searcher, Fetcher, Chunker, Synthesizer, Citer; IntentParser, StyleAdapter, DraftWriter, Polisher, VariantGenerator). Implement with OpenAI Agents SDK (TypeScript). 
- Use Agents SDK tool calls + events; rely on the built-in tracing to review runs in the OpenAI dashboard. 
