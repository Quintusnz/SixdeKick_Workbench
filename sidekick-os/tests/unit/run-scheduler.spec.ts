import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.useFakeTimers();
  process.env.SIDEKICK_MAX_CONCURRENCY = '1';
});

describe('RunScheduler', () => {
  it('queues runs beyond concurrency limit', async () => {
    const { RunScheduler } = await import('@/server/runs/scheduler');
    const { runStore } = await import('@/server/runs/store');
    runStore.reset();

    const scheduler = new RunScheduler();
    const steps = [
      { id: 'plan', name: 'Plan' },
      { id: 'execute', name: 'Execute' },
    ];

    const runIdA = scheduler.enqueue({
      title: 'Run A',
      workflow: 'Test',
      steps,
      userId: 'user-1',
      workflowId: 'wf',
    });
    const runIdB = scheduler.enqueue({
      title: 'Run B',
      workflow: 'Test',
      steps,
      userId: 'user-1',
      workflowId: 'wf',
    });

    expect(runStore.getRun(runIdB)?.status).toBe('queued');

    await vi.runAllTimersAsync();

    expect(runStore.getRun(runIdA)?.status).toBe('done');
    expect(runStore.getRun(runIdB)?.status).toBe('done');
  });
});
