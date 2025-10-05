export interface RunPersistenceAdapter {
  save(runId: string): Promise<void>;
}

export const runPersistence: RunPersistenceAdapter = {
  async save() {
    // Placeholder for SQLite or external persistence integration.
  },
};
