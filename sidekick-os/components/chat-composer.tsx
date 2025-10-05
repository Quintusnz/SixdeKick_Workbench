'use client';

import { FormEvent, useState } from 'react';
import { SendHorizonal, Sparkles } from 'lucide-react';
import { cn } from '@/utils/cn';

const quickActions = [
  'Draft email',
  'Summarize thread',
  'Research a topic',
  'Generate proposal',
  'Create task plan',
  'Write social post',
  'Analyze CSV',
];

interface ChatComposerProps {
  isStreaming: boolean;
  onSubmit: (payload: { intent: string; workflowId?: string }) => Promise<void>;
}

export function ChatComposer({ isStreaming, onSubmit }: ChatComposerProps) {
  const [value, setValue] = useState('');
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim()) {
      return;
    }

    await onSubmit({ intent: value, workflowId: mapActionToWorkflow(selectedAction) });
    setValue('');
    setSelectedAction(null);
  };

  const appendQuickAction = (action: string) => {
    setSelectedAction(action);
    if (!value) {
      setValue(action + ' ');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-white/10 bg-[#161a2a] p-4 shadow-xl">
      <div className="flex flex-wrap gap-2">
        {quickActions.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => appendQuickAction(action)}
            className={cn(
              'flex items-center gap-1 rounded-full border border-[#2B2D42] px-3 py-1 text-xs text-zinc-300 transition hover:border-[#EF233C] hover:text-white',
              selectedAction === action && 'border-[#EF233C] bg-[#2B2D42] text-white',
            )}
          >
            <Sparkles className="h-3 w-3" />
            {action}
          </button>
        ))}
      </div>
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="h-32 w-full resize-none rounded-lg border border-white/10 bg-[#0f111a] p-3 text-sm text-zinc-200 shadow-inner focus:border-[#EF233C] focus:outline-none"
        placeholder="Describe what you need and press Enter"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            (event.currentTarget.form as HTMLFormElement | null)?.requestSubmit();
          }
        }}
      />
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>Enter to send | Shift+Enter for newline | / focuses input</span>
        <button
          type="submit"
          disabled={isStreaming || value.trim().length === 0}
          className="flex items-center gap-2 rounded-full bg-[#EF233C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#d90429] disabled:cursor-not-allowed disabled:bg-[#2B2D42]"
        >
          <SendHorizonal className="h-4 w-4" />
          {isStreaming ? 'Streaming.' : 'Send'}
        </button>
      </div>
    </form>
  );
}

function mapActionToWorkflow(action: string | null): string | undefined {
  if (!action) {
    return undefined;
  }

  if (action.toLowerCase().includes('email')) {
    return 'email-draft';
  }

  if (action.toLowerCase().includes('research')) {
    return 'web-research';
  }

  return undefined;
}

