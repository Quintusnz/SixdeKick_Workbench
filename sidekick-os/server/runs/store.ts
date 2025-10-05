import { ActivityRun, ActivityStepLog, RunSummary } from '@/models/activity';
import { nanoid } from 'nanoid';

export interface CreateRunInput {
  title: string;
  workflow: string;
  steps: Pick<ActivityStepLog, 'id' | 'name'>[];
}

export class RunStore {
  private runs = new Map<string, ActivityRun>();

  createRun(input: CreateRunInput): ActivityRun {
    const id = nanoid();
    const now = Date.now();
    const steps: ActivityStepLog[] = input.steps.map((step, index) => ({
      ...step,
      status: index === 0 ? 'running' : 'queued',
      progress: 0,
      startedAt: index === 0 ? now : 0,
    }));

    const run: ActivityRun = {
      id,
      title: input.title,
      workflow: input.workflow,
      status: 'running',
      steps,
      createdAt: now,
      activeStepId: steps[0]?.id,
    };

    this.runs.set(id, run);
    return run;
  }

  updateRun(id: string, patch: Partial<ActivityRun>): ActivityRun | undefined {
    const existing = this.runs.get(id);

    if (!existing) {
      return undefined;
    }

    const updated = { ...existing, ...patch } as ActivityRun;
    this.runs.set(id, updated);
    return updated;
  }

  listRuns(): ActivityRun[] {
    return [...this.runs.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  getRun(id: string): ActivityRun | undefined {
    return this.runs.get(id);
  }

  upsertStep(runId: string, step: Partial<ActivityStepLog> & { id: string }): ActivityRun | undefined {
    const run = this.runs.get(runId);

    if (!run) {
      return undefined;
    }

    const steps = run.steps.map((existingStep) =>
      existingStep.id === step.id ? { ...existingStep, ...step } : existingStep,
    );

    const updated: ActivityRun = { ...run, steps };
    this.runs.set(runId, updated);
    return updated;
  }

  addStep(runId: string, step: ActivityStepLog): ActivityRun | undefined {
    const run = this.runs.get(runId);

    if (!run) {
      return undefined;
    }

    const steps = [...run.steps, step];
    const updated: ActivityRun = { ...run, steps };
    this.runs.set(runId, updated);
    return updated;
  }

  summarize(run: ActivityRun): RunSummary {
    const total = run.steps.length;
    const completed = run.steps.filter((step) => step.status === 'done').length;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
    const activeStep = run.steps.find((step) => step.id === run.activeStepId);

    return {
      id: run.id,
      title: run.title,
      workflow: run.workflow,
      status: run.status,
      progress,
      activeStepName: activeStep?.name,
      startedAt: run.createdAt,
    } as RunSummary;
  }

  reset(): void {
    this.runs.clear();
  }
}

export const runStore = new RunStore();
