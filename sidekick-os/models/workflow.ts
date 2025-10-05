export interface WorkflowStepDef {
  id: string;
  agent: string;
  input?: Record<string, unknown>;
  outputs?: string[];
  next: string[];
  tools?: string[];
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  version: string;
  description?: string;
  steps: WorkflowStepDef[];
  entry: string;
  ui?: {
    icon?: string;
    color?: string;
    inputFormSchema?: Record<string, unknown>;
  };
  permissions?: string[];
}
