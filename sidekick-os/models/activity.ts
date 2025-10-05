export type ActivityStatus = 'queued' | 'running' | 'blocked' | 'done' | 'error';

export interface ActivityStepLog {
  id: string;
  name: string;
  status: ActivityStatus;
  progress: number;
  startedAt: number;
  endedAt?: number;
  message?: string;
}

export interface ActivityRun {
  id: string;
  title: string;
  workflow: string;
  status: ActivityStatus;
  steps: ActivityStepLog[];
  createdAt: number;
  activeStepId?: string;
  priority?: 'low' | 'normal' | 'high';
  parentRunId?: string;
}

export interface RunSummary {
  id: string;
  title: string;
  workflow: string;
  status: ActivityStatus;
  progress: number;
  activeStepName?: string;
  startedAt: number;
}

export interface ActivityEvent {
  runId: string;
  stepId: string;
  stepName: string;
  status: ActivityStatus;
  progress?: number;
  ts: number;
  message?: string;
  payload?: Record<string, unknown>;
}
