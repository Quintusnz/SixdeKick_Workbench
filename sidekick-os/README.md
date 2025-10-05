# SideKick Workbench MVP

SideKick Workbench is a three-pane AI operating console built with Next.js 14, Tailwind, shadcn-inspired components, and the Vercel AI SDK. It showcases orchestrated workflows (web research, email drafting) with live Activities telemetry and a dashboard of outcomes.

## Getting Started

`ash
npm install
npm run dev
`

Visit http://localhost:3000 to open the workbench. Navigation and Activities panes are collapsible; use the pills on each side to toggle.

## Scripts

| Command | Description |
| --- | --- |
| 
pm run dev | Start the Next.js dev server |
| 
pm run build | Create a production build |
| 
pm run start | Run the production server |
| 
pm run lint | Execute ESLint checks |
| 
pm run test | Run the Vitest suite |
| 
pm run typecheck | TypeScript type checks |
| 
pm run format | Verify formatting with Prettier |

## Environment

Copy .env.example to .env.local and populate values (see docs/configuration.md). The app requires OPENAI_API_KEY even though orchestration is stubbed in v0.1.

## Project Structure

`
app/                  App Router pages (dashboard, workflows, knowledge, settings)
components/           UI building blocks (chat, panes, dashboard widgets)
docs/                 Extensibility, observability, journeys, release notes
models/               Shared domain types
server/               In-memory agents, scheduler, providers, memory graph
store/                Zustand stores for UI and runs state
hooks/                Reusable client hooks (activities stream)
plugins/              Example plugin manifests (hello-research)
tests/                Vitest specs (unit + setup)
`

## Notes

- Chat sends requests to /api/chat, which triggers the orchestrator stub and schedules runs.
- Activities stream via SSE from /api/activities/stream and feed the Runs Tray + Activity feed.
- The dashboard uses in-memory state; replace with persistence for multi-user scenarios.
- Admin observability pages should be gated by SIDEKICK_ADMIN_EMAILS before production.
- Vercel AI SDK v5 remains the preferred interface when swapping in real model calls.
