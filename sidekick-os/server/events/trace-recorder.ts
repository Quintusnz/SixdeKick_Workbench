import { TraceSpan } from '@/models/trace';

const spans: TraceSpan[] = [];

export function recordSpan(span: TraceSpan): void {
  spans.push(span);
}

export function listSpans(runId?: string): TraceSpan[] {
  if (!runId) {
    return [...spans];
  }

  return spans.filter((span) => span.runId === runId);
}
