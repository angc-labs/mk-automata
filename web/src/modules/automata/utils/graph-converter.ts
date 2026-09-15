import type { GraphJsonDto } from 'mk-automata-lib';
import { MarkerType, type Edge, type Node } from '@xyflow/react';
import { computeDagreLayout } from '../layout/dagre-layout';

export interface ActiveTransitionInfo {
  source?: string[];
  target?: string[];
  symbol?: string | null;
}

export interface ConvertGraphResult {
  nodes: Node[];
  edges: Edge[];
}

// convierte un grafo dto en nodos y aristas estilizados con tema oscuro
export function convertGraphToFlow(
  graph: GraphJsonDto,
  activeStateIds: string[] = [],
  activeTransition?: ActiveTransitionInfo
): ConvertGraphResult {
  if (!graph || !Array.isArray(graph.nodes)) {
    return { nodes: [], edges: [] };
  }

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

  (graph.edges || []).forEach((e) => {
    const key = `${e.source}__${e.target}`;
    if (!edgeMap.has(key)) {
      edgeMap.set(key, []);
    }
    const list = edgeMap.get(key)!;
    if (!list.includes(e.label)) {
      list.push(e.label);
    }
  });

  const dummyEdges: Edge[] = [];
  edgeMap.forEach((_, key) => {
    const [source, target] = key.split('__');
    dummyEdges.push({ id: `d_${key}`, source, target });
  });

  const layoutedNodes = computeDagreLayout(rawNodes, dummyEdges);
  const nodeMap = new Map<string, Node>();
  layoutedNodes.forEach((n) => nodeMap.set(n.id, n));

  const edges: Edge[] = [];
  let edgeIndex = 0;

  edgeMap.forEach((symbols, key) => {
    const [source, target] = key.split('__');
    const label = symbols.join(', ');
    const isSelfLoop = source === target;

    let isTraversed = false;
    if (activeTransition && activeTransition.source && activeTransition.target) {
      isTraversed =
        activeTransition.source.includes(source) &&
        activeTransition.target.includes(target) &&
        (!activeTransition.symbol || symbols.includes(activeTransition.symbol));
    }

    const sourceNode = nodeMap.get(source);
    const targetNode = nodeMap.get(target);
    const isBackward = sourceNode && targetNode && sourceNode.position.x > targetNode.position.x;

    let sourceHandle = 'right-source';
    let targetHandle = 'left-target';
    let edgeType = 'bezier';

    if (isSelfLoop) {
      sourceHandle = 'top-source';
      targetHandle = 'right-target';
      edgeType = 'smoothstep';
    } else if (isBackward) {
      sourceHandle = 'bottom-source';
      targetHandle = 'bottom-target';
      edgeType = 'smoothstep';
    }

    edges.push({
      id: `edge_${edgeIndex++}`,
      source,
      target,
      sourceHandle,
      targetHandle,
      label,
      type: edgeType,
      animated: isTraversed,
      style: {
        strokeWidth: isTraversed ? 2.4 : 1.6,
        stroke: isTraversed ? '#f59e0b' : '#334155',
        strokeDasharray: isTraversed ? '6,4' : undefined,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 14,
        height: 14,
        color: isTraversed ? '#f59e0b' : '#64748b',
      },
      labelStyle: {
        fill: isTraversed ? '#f59e0b' : '#cbd5e1',
        fontWeight: 600,
        fontSize: 11,
        fontFamily: 'monospace',
      },
      labelBgStyle: {
        fill: '#0c0d12',
        stroke: isTraversed ? '#f59e0b' : '#232731',
        strokeWidth: 1,
        rx: 4,
        ry: 4,
      },
      labelBgPadding: [6, 4],
    });
  });

  return { nodes: layoutedNodes, edges };
}
