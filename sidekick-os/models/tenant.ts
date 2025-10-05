export interface TenantConfig {
  id: string;
  enabledWorkflows: string[];
  featureFlags?: Record<string, boolean>;
}
