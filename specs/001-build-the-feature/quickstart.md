# Quickstart: AI Agent Pipelines in Workbench

## 1. Prerequisites
- Node.js 18.18+ and npm 9+
- OpenAI API key in `.env.local` (`OPENAI_API_KEY`)
- SIDEKICK settings:
  - `SIDEKICK_MAX_CONCURRENCY=5`
  - `SIDEKICK_OBSERVABILITY_ENABLED=true`
  - `SIDEKICK_ADMIN_EMAILS` listing workspace Admin users
  - `SIDEKICK_TRACE_RETENTION_DAYS=60`

## 2. Install & Setup
```bash
npm install
```
Create `.env.local` with required variables. Ensure mock providers have seed data under `tests/__fixtures__/`.

## 3. Run Development Server
```bash
npm run dev
```
- Visit `http://localhost:3000/workbench`.
- Use Runs Tray to monitor concurrent runs.

## 4. Seed Sample Data (optional)
```bash
npm run seed:mocks
```
- Populates fixture citations and style samples for demos.

## 5. Execute Test Suites
```bash
npm test
npm run test:integration -- tests/integration/web-research-run.spec.ts
npm run lint
```
Ensure Vitest streaming mocks pass before merging.

## 6. Manual Verification Checklist
1. Start Web Research workflow; confirm plan appears within 1.5s and citations rendered.
2. Start Email Drafting workflow with style samples; confirm three variants returned.
3. Trigger more than five simultaneous runs to observe queue messaging.
4. Cancel an in-progress run and verify state transitions.
5. As Admin, open Run Inspector and confirm trace spans limited to last 60 days.

## 7. Deployment Notes
- Run `npm run build` before production deployment.
- Confirm environment variables replicated in production.
- Schedule nightly purge job (cron or serverless scheduler) to enforce trace retention.

---
Generated on 2025-10-04.