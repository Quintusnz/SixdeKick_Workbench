import { MemoryEdge, MemoryNode, MemoryNodeType } from '@/models/memory';

export interface MemoryGraph {
  addNode(node: MemoryNode): void;
  getNode(id: string): MemoryNode | undefined;
  updateNode(id: string, patch: Partial<MemoryNode>): MemoryNode | undefined;
  connect(edge: MemoryEdge): void;
  getEdges(fromId?: string): MemoryEdge[];
  findByType(type: MemoryNodeType): MemoryNode[];
  getStylePreferences(): Record<string, unknown> | null;
  reset(): void;
}

class InMemoryMemoryGraph implements MemoryGraph {
  private nodes = new Map<string, MemoryNode>();
  private edges: MemoryEdge[] = [];

  addNode(node: MemoryNode): void {
    this.nodes.set(node.id, node);
  }

  getNode(id: string): MemoryNode | undefined {
    return this.nodes.get(id);
  }

  updateNode(id: string, patch: Partial<MemoryNode>): MemoryNode | undefined {
    const existing = this.nodes.get(id);

    if (!existing) {
      return undefined;
    }

    const updated: MemoryNode = { ...existing, ...patch };
    this.nodes.set(id, updated);
    return updated;
  }

  connect(edge: MemoryEdge): void {
    this.edges.push(edge);
  }

  getEdges(fromId?: string): MemoryEdge[] {
    if (!fromId) {
      return [...this.edges];
    }

    return this.edges.filter((edge) => edge.from === fromId || edge.to === fromId);
  }

  findByType(type: MemoryNodeType): MemoryNode[] {
    return [...this.nodes.values()].filter((node) => node.type === type);
  }

  getStylePreferences(): Record<string, unknown> | null {
    const styleNode = [...this.nodes.values()].find((node) => node.type === 'style');
    return styleNode?.meta ?? null;
  }

  reset(): void {
    this.nodes.clear();
    this.edges = [];
  }
}

export const memoryGraph: MemoryGraph = new InMemoryMemoryGraph();
