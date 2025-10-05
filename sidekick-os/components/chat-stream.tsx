'use client';

import { Clipboard } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  planSteps?: string[];
  resultCard?: React.ReactNode;
}

interface ChatStreamProps {
  messages: ChatMessage[];
  isStreaming: boolean;
}

export function ChatStream({ messages, isStreaming }: ChatStreamProps) {
  return (
    <div className="relative space-y-4">
      {messages.map((message) => (
        <article
          key={message.id}
          className={cn(
            'rounded-xl border border-white/10 bg-[#161a2a]/80 p-4 shadow',
            message.role === 'user' && 'bg-[#2B2D42]/60 text-white',
          )}
        >
          <header className="mb-2 flex items-center justify-between text-xs uppercase tracking-wide text-zinc-400">
            <span>{message.role === 'user' ? 'You' : 'SideKick'}</span>
            <CopyButton content={message.content} />
          </header>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
            {message.content}
          </p>
          {message.planSteps && message.planSteps.length > 0 && (
            <div className="mt-3 grid gap-2 rounded-lg border border-[#2B2D42] bg-[#0f111a] p-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#EF233C]">
                Plan Preview
              </span>
              <ol className="space-y-1 text-sm text-zinc-300">
                {message.planSteps.map((step, index) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-[#EF233C]" />
                    <span>
                      <strong className="mr-1 text-zinc-200">Step {index + 1}.</strong>
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {message.resultCard && <div className="mt-3">{message.resultCard}</div>}
        </article>
      ))}
      {isStreaming && (
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#EF233C]" />
          Streaming response.
        </div>
      )}
    </div>
  );
}

function CopyButton({ content }: { content: string }) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch (error) {
      console.error('Failed to copy', error);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-widest text-zinc-400 hover:border-[#EF233C] hover:text-white"
    >
      <Clipboard className="h-3 w-3" /> Copy
    </button>
  );
}
