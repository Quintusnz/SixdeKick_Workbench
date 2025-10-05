import { describe, expect, it } from 'vitest';
import { listWorkflows, getWorkflow } from '@/server/agents/registry';

describe('Workflow registry', () => {
  it('exposes default workflows', () => {
    const workflows = listWorkflows();
    expect(workflows.length).toBeGreaterThanOrEqual(2);
  });

  it('retrieves workflow by id', () => {
    const workflow = getWorkflow('web-research');
    expect(workflow?.steps[0]?.id).toBe('planner');
  });
});
