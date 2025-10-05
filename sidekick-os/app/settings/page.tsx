"use client";

import { useState } from "react";
import { ToggleLeft, ToggleRight } from "lucide-react";

const MODELS = ["gpt-4.1-mini", "gpt-4.1", "gpt-omni"];

export default function SettingsPage() {
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [observability, setObservability] = useState(true);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-white">Settings</h1>
        <p className="text-sm text-zinc-400">
          Adjust orchestrator defaults. Advanced configuration and API keys remain read-only for v0.1.
        </p>
      </header>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#12172a] p-5">
          <h2 className="text-sm font-semibold text-white">Default Model</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Choose which OpenAI model the orchestrator triggers when no override is provided.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-300">
            {MODELS.map((model) => (
              <li key={model}>
                <button
                  type="button"
                  onClick={() => setSelectedModel(model)}
                  className={`flex w-full items-center justify-between rounded-lg border border-white/10 px-3 py-2 text-left transition ${selectedModel === model ? "border-[#EF233C] bg-[#2B2D42] text-white" : "hover:border-[#EF233C]/60"}`}
                >
                  <span>{model}</span>
                  {selectedModel === model ? (
                    <ToggleRight className="h-4 w-4 text-[#EF233C]" />
                  ) : (
                    <ToggleLeft className="h-4 w-4 text-zinc-500" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#12172a] p-5">
          <h2 className="text-sm font-semibold text-white">Observability</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Streaming traces and activity logs keep orchestrator runs debuggable. Toggle for development only.
          </p>
          <button
            type="button"
            onClick={() => setObservability((prev) => !prev)}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0f111a] px-4 py-2 text-sm text-zinc-200 transition hover:border-[#EF233C]"
          >
            {observability ? (
              <ToggleRight className="h-4 w-4 text-emerald-400" />
            ) : (
              <ToggleLeft className="h-4 w-4 text-zinc-500" />
            )}
            {observability ? "Observability enabled" : "Observability paused"}
          </button>
          <p className="mt-3 text-xs text-zinc-400">
            Current admins: values loaded from SIDEKICK_ADMIN_EMAILS.
          </p>
        </div>
      </section>
    </div>
  );
}
