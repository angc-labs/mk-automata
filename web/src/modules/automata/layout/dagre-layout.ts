import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';

// calcula automaticamente las coordenadas de los nodos de izquierda a derecha
export function computeDagreLayout(nodes: Node[], edges: Edge[]): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'LR', nodesep: 50, ranksep: 90, marginx: 40, marginy: 40 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: 50, height: 50 });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  return nodes.map((node) => {
    const nodeWithPos = g.node(node.id);
    return {
      ...node,
      position: {
        x: (nodeWithPos?.x ?? 0) - 25,
        y: (nodeWithPos?.y ?? 0) - 25,
      },
    };
  });
}
