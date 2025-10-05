# Extensibility

The SideKick Workbench exposes a lightweight workflow registry so bespoke tenant workflows can ship without forking core code. To add a workflow:

1. Create a folder under plugins/<your-workflow>/.
2. Provide a manifest.json describing the workflow id, version, display name, and required permissions.
3. Implement orchestrator-compatible sub-agents in plugins/<your-workflow>/server/agents/ that export the same interface as built-ins.
4. Optional: expose a client/card.tsx file that renders custom descriptions or input forms in the Workflows gallery.

At build time the registry scans plugins/**/manifest.json, merges definitions with the default library, and surfaces them through /api/plugins/registry. Each manifest can opt-in to additional permissions that the orchestrator will request from the user before execution.

v0.1 keeps execution in-process and relies on the in-memory scheduler. Future releases will mount plugin sandboxes with stricter isolation.
