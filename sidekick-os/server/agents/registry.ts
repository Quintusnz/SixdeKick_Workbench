import { WorkflowDefinition } from '@/models/workflow';

const workflows: WorkflowDefinition[] = [
  {
    id: 'web-research',
    name: 'Web Research',
    version: '0.1',
    description: 'Plan, research, synthesize, and cite sources for a research brief.',
    entry: 'planner',
    steps: [
      { id: 'planner', agent: 'Planner', next: ['searcher'], tools: [] },
      { id: 'searcher', agent: 'Searcher', next: ['fetcher'], tools: ['search'] },
      { id: 'fetcher', agent: 'Fetcher', next: ['chunker'], tools: ['fetch'] },
      { id: 'chunker', agent: 'Chunker', next: ['synthesizer'], tools: [] },
      { id: 'synthesizer', agent: 'Synthesizer', next: ['citer'], tools: [] },
      { id: 'citer', agent: 'Citer', next: [], tools: [] },
    ],
    ui: {
      icon: 'Globe',
      color: '#2B2D42',
    },
  },
  {
    id: 'email-draft',
    name: 'Email Draft',
    version: '0.1',
    description: 'Craft polished email drafts with variants and tone controls.',
    entry: 'intent-parser',
    steps: [
      { id: 'intent-parser', agent: 'IntentParser', next: ['style-adapter'], tools: [] },
      { id: 'style-adapter', agent: 'StyleAdapter', next: ['draft-writer'], tools: [] },
      { id: 'draft-writer', agent: 'DraftWriter', next: ['polisher'], tools: [] },
      { id: 'polisher', agent: 'Polisher', next: ['variant-generator'], tools: [] },
      { id: 'variant-generator', agent: 'VariantGenerator', next: [], tools: [] },
    ],
    ui: {
      icon: 'MailPlus',
      color: '#D90429',
    },
  },
];

export function listWorkflows(): WorkflowDefinition[] {
  return workflows;
}

export function getWorkflow(workflowId: string): WorkflowDefinition | undefined {
  return workflows.find((workflow) => workflow.id === workflowId);
}

export function resolveDefaultWorkflow(intent: string): WorkflowDefinition {
  if (intent.toLowerCase().includes('research')) {
    return workflows[0];
  }

  if (intent.toLowerCase().includes('email')) {
    return workflows[1];
  }

  return workflows[0];
}
