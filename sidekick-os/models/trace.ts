export interface TraceSpan {
  spanId: string;
  parentSpanId?: string;
  runId: string;
  stepId?: string;
  toolCallId?: string;
  name: string;
  status: 'ok' | 'error';
  startedAt: number;
  endedAt?: number;
  attrs?: Record<string, unknown>;
}

export interface RunMetadata {
  runId: string;
  userId: string;
  workflowId: string;
  model: string;
  temperature?: number;
  top_p?: number;
  createdAt: number;
}
