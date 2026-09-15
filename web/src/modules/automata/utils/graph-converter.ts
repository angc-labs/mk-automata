import type { GraphJsonDto } from 'mk-automata-lib';
import type { Edge, Node } from '@xyflow/react';
import { computeDagreLayout } from '../layout/dagre-layout';

export interface ConvertGraphResult {
  nodes: Node[];
  edges: Edge[];
}

// convierte un grafo dto en nodos y aristas para react flow
export function convertGraphToFlow(
  graph: GraphJsonDto,
  activeStateIds: string[] = []
): ConvertGraphResult {
  const activeSet = new Set(activeStateIds);

  const rawNodes: Node[] = graph.nodes.map((n) => ({
    id: n.id,
    type: 'state',
    data: {
      label: n.label,
      isInitial: n.isInitial,
      isAccepting: n.isAccepting,
      isActive: activeSet.has(n.id),
    },
    position: { x: 0, y: 0 },
  }));

  const edgeMap = new Map<string, string[]>();

  graph.edges.forEach((e) => {
    const key = `${e.source}__${e.target}`;
    if (!edgeMap.has(key)) {
      edgeMap.set(key, []);
    }
    const list = edgeMap.get(key)!;
    if (!list.includes(e.label)) {
      list.push(e.label);
    }
  });

  const rawEdges: Edge[] = [];
  let edgeIndex = 0;

  edgeMap.forEach((symbols, key) => {
    const [source, target] = key.split('__');
    const label = symbols.join(', ');
    const isSelfLoop = source === target;

    rawEdges.push({
      id: `edge_${edgeIndex++}`,
      source,
      target,
      label,
      type: isSelfLoop ? 'smoothstep' : 'bezier',
      animated: false,
      style: { strokeWidth: 1.8, stroke: '#64748b' },
      labelStyle: { fill: '#1e293b', fontWeight: 600, fontSize: 11 },
      labelBgStyle: { fill: '#f8fafc', rx: 3, ry: 3 },
      labelBgPadding: [3, 2],
    });
  });

  const layoutedNodes = computeDagreLayout(rawNodes, rawEdges);

  return { nodes: layoutedNodes, edges: rawEdges };
}
