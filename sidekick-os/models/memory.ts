export type MemoryNodeType = 'pref' | 'doc' | 'section' | 'chunk' | 'style';

export interface MemoryNode {
  id: string;
  type: MemoryNodeType;
  content?: string;
  meta?: Record<string, unknown>;
}

export interface MemoryEdge {
  from: string;
  to: string;
  type: string;
}
