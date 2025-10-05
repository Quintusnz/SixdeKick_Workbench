import { describe, expect, it, beforeEach } from 'vitest';
import { memoryGraph } from '@/server/memory/memory-graph';

beforeEach(() => {
  memoryGraph.reset();
});

describe('MemoryGraph', () => {
  it('stores and retrieves nodes', () => {
    memoryGraph.addNode({ id: 'doc-1', type: 'doc', content: 'Document' });

    expect(memoryGraph.getNode('doc-1')).toMatchObject({ content: 'Document' });
  });

  it('tracks edges between nodes', () => {
    memoryGraph.addNode({ id: 'doc-1', type: 'doc' });
    memoryGraph.addNode({ id: 'chunk-1', type: 'chunk' });
    memoryGraph.connect({ from: 'doc-1', to: 'chunk-1', type: 'contains' });

    expect(memoryGraph.getEdges('doc-1')).toHaveLength(1);
  });
});
