import { ActivityEvent, ActivityStatus } from '@/models/activity';
import { getEnv } from '@/server/config/env';
import { emitActivity } from '@/server/events/activities-stream';
import { runStore, CreateRunInput } from '@/server/runs/store';

interface RunRequest extends CreateRunInput {
  userId: string;
  workflowId: string;
}

interface ScheduledRun {
  runId: string;
  request: RunRequest;
}

const PROGRESS_INTERVAL = 400;

export class RunScheduler {
  private queue: ScheduledRun[] = [];
  private active = new Set<string>();
  private readonly maxConcurrency = getEnv().SIDEKICK_MAX_CONCURRENCY;

  enqueue(request: RunRequest): string {
    const run = runStore.createRun({
      title: request.title,
      workflow: request.workflow,
      steps: request.steps,
    });

    const scheduled: ScheduledRun = { runId: run.id, request };

    if (this.active.size < this.maxConcurrency) {
      this.startRun(scheduled);
    } else {
      this.queue.push(scheduled);
      emitActivity({
        runId: run.id,
        stepId: run.steps[0]?.id ?? 'initial',
        stepName: run.steps[0]?.name ?? 'Queued',
        status: 'queued',
        ts: Date.now(),
        message: 'Queued awaiting capacity',
      });
      runStore.updateRun(run.id, { status: 'queued' as ActivityStatus });
    }

    return run.id;
  }

  cancel(runId: string): void {
    if (this.active.has(runId)) {
      runStore.updateRun(runId, { status: 'error' });
      emitActivity({
        runId,
        stepId: 'cancelled',
        stepName: 'Cancelled',
        status: 'error',
        ts: Date.now(),
        message: 'Run cancelled by user',
      });
      this.active.delete(runId);
      this.processQueue();
      return;
    }

    this.queue = this.queue.filter((task) => task.runId !== runId);
    runStore.updateRun(runId, { status: 'error' });
  }

  private processQueue(): void {
    if (this.queue.length === 0) {
      return;
    }

    if (this.active.size >= this.maxConcurrency) {
      return;
    }

    const next = this.queue.shift();
    if (next) {
      this.startRun(next);
    }
  }

  private startRun(task: ScheduledRun): void {
    this.active.add(task.runId);
    runStore.updateRun(task.runId, { status: 'running', createdAt: Date.now() });
    this.simulateRun(task).finally(() => {
      this.active.delete(task.runId);
      this.processQueue();
    });
  }

  private async simulateRun(task: ScheduledRun): Promise<void> {
    const run = runStore.getRun(task.runId);
    if (!run) {
      return;
    }

    for (const step of run.steps) {
      runStore.updateRun(task.runId, { activeStepId: step.id });
      emitActivity({
        runId: task.runId,
        stepId: step.id,
        stepName: step.name,
        status: 'running',
        ts: Date.now(),
        progress: 0,
      });

      let progress = 10;
      await new Promise<void>((resolve) => {
        const timer = setInterval(() => {
          progress += 30;
          if (progress >= 100) {
            clearInterval(timer);
            runStore.upsertStep(task.runId, {
              id: step.id,
              status: 'done',
              endedAt: Date.now(),
              progress: 100,
            });
            emitActivity({
              runId: task.runId,
              stepId: step.id,
              stepName: step.name,
              status: 'done',
              ts: Date.now(),
              progress: 100,
              message: `${step.name} completed`,
            } as ActivityEvent);
            resolve();
          } else {
            runStore.upsertStep(task.runId, {
              id: step.id,
              status: 'running',
              progress,
            });
            emitActivity({
              runId: task.runId,
              stepId: step.id,
              stepName: step.name,
              status: 'running',
              ts: Date.now(),
              progress,
            });
          }
        }, PROGRESS_INTERVAL);
      });
    }

    runStore.updateRun(task.runId, { status: 'done', activeStepId: undefined });
    emitActivity({
      runId: task.runId,
      stepId: 'complete',
      stepName: 'Completed',
      status: 'done',
      ts: Date.now(),
      message: 'Workflow complete',
    });
  }
}

export const runScheduler = new RunScheduler();


