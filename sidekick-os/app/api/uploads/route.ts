import { NextRequest } from "next/server";
import { nanoid } from "nanoid";
import { memoryGraph } from "@/server/memory/memory-graph";
import type { MemoryNode, MemoryEdge } from "@/models/memory";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const name = typeof body.name === "string" ? body.name : "Uploaded Document";
  const content = typeof body.content === "string" ? body.content : "";

  const docId = nanoid();
  const sectionId = nanoid();
  const chunkId = nanoid();

  const nodes: MemoryNode[] = [
    { id: docId, type: "doc", content: name },
    { id: sectionId, type: "section", content: `${name} - Section 1` },
    { id: chunkId, type: "chunk", content: content.slice(0, 200) },
  ];

  nodes.forEach((node) => memoryGraph.addNode(node));

  const edges: MemoryEdge[] = [
    { from: docId, to: sectionId, type: "contains" },
    { from: sectionId, to: chunkId, type: "contains" },
  ];

  edges.forEach((edge) => memoryGraph.connect(edge));

  return Response.json({
    documentId: docId,
    nodes,
    edges,
  });
}
