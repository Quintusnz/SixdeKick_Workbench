"use client";

import { useState } from "react";
import { nanoid } from "nanoid";
import { ChatComposer } from "@/components/chat-composer";
import { ChatStream, ChatMessage } from "@/components/chat-stream";
import { useRunsStore } from "@/store/runs";
import { useUIStore } from "@/store/ui";

export default function WorkbenchPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const upsertRun = useRunsStore((state) => state.upsertRun);
  const setFocusedRun = useUIStore((state) => state.setFocusedRun);

  const handleSubmit = async ({ intent, workflowId }: { intent: string; workflowId?: string }) => {
    const userMessage: ChatMessage = {
      id: nanoid(),
      role: "user",
      content: intent,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ intent, workflowId }),
      });

      if (!response.ok) {
        throw new Error("Chat request failed");
      }

      const data = await response.json();
      const planSteps: string[] = data.plan?.steps ?? [];
      const resultCard = buildResultCard(data.result);

      const assistantMessage: ChatMessage = {
        id: nanoid(),
        role: "assistant",
        content: `Workflow **${data.plan?.workflow?.name ?? "SideKick"}** is executing. Preview the plan and monitor Activities for live progress.`,
        planSteps,
        resultCard,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      upsertRun({
        id: data.runId,
        title: data.plan?.workflow?.name ?? "Workflow run",
        workflow: data.plan?.workflow?.id ?? "generic",
        status: "running",
        progress: 0,
        activeStepName: planSteps[0],
        startedAt: Date.now(),
      });

      setFocusedRun(data.runId);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: nanoid(),
          role: "assistant",
          content: "Something went wrong triggering the workflow. Please try again.",
        },
      ]);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex h-full flex-col gap-6 overflow-hidden">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-white">Conversational Workbench</h1>
        <p className="text-sm text-zinc-400">
          Guide the orchestrator, review plans, and watch sub-agents deliver polished assets.
        </p>
      </header>
      <section className="flex-1 overflow-y-auto pr-2">
        <ChatStream messages={messages} isStreaming={isStreaming} />
      </section>
      <ChatComposer isStreaming={isStreaming} onSubmit={handleSubmit} />
    </div>
  );
}

function buildResultCard(result: Record<string, unknown>) {
  if (!result) {
    return null;
  }

  if (result.type === "research-brief") {
    return (
      <div className="space-y-3 rounded-lg border border-white/10 bg-[#0f111a] p-4 text-sm text-zinc-300">
        <div>
          <h4 className="text-base font-semibold text-white">{String(result.title ?? "Research Brief")}</h4>
          <p className="mt-2 text-sm text-zinc-300">{String(result.summary ?? "")}</p>
        </div>
        {Array.isArray(result.citations) && result.citations.length > 0 && (
          <details className="rounded-md border border-white/10 bg-[#161a2a]/60 p-3">
            <summary className="cursor-pointer text-xs uppercase tracking-widest text-zinc-400">
              Citations
            </summary>
            <ul className="mt-2 space-y-1 text-sm">
              {(result.citations as Array<{ label: string; url: string }>).map((citation) => (
                <li key={citation.url}>
                  <a className="text-[#EF233C] hover:underline" href={citation.url} target="_blank" rel="noreferrer">
                    {citation.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    );
  }

  if (result.type === "email-draft") {
    return (
      <div className="space-y-3 rounded-lg border border-white/10 bg-[#0f111a] p-4 text-sm text-zinc-300">
        <div>
          <span className="text-xs uppercase tracking-widest text-zinc-500">Subject</span>
          <p className="text-base font-semibold text-white">{String(result.subject ?? "")}</p>
        </div>
        <div>
          <span className="text-xs uppercase tracking-widest text-zinc-500">Primary Draft</span>
          <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-200">{String(result.body ?? "")}</p>
        </div>
        {Array.isArray(result.variants) && (
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-zinc-500">Variants</span>
            {result.variants.map((variant: string, index: number) => (
              <div key={`${variant}-${index}`} className="rounded-md border border-white/5 bg-[#161a2a] p-3">
                <p className="text-sm text-zinc-200">{variant}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-white/10 bg-[#0f111a] p-4 text-sm text-zinc-300">
      <pre className="overflow-x-auto text-xs">{JSON.stringify(result, null, 2)}</pre>
    </div>
  );
}

