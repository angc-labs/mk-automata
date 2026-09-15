import * as React from 'react';
import type { GraphJsonDto } from 'mk-automata-lib';
import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
  type NodeTypes,
} from '@xyflow/react';
import { StateNode } from '../nodes/state-node';
import { convertGraphToFlow } from '../utils/graph-converter';

const nodeTypes: NodeTypes = {
  state: StateNode,
};

interface AutomataViewerContentProps {
  graph: GraphJsonDto;
  activeStateIds?: string[];
  className?: string;
}

// contenido interno con ajuste automatico de camara
function AutomataViewerContent({
  graph,
  activeStateIds = [],
  className,
}: AutomataViewerContentProps) {
  const { fitView } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  React.useEffect(() => {
    const { nodes: flowNodes, edges: flowEdges } = convertGraphToFlow(graph, activeStateIds);
    setNodes(flowNodes);
    setEdges(flowEdges);

    const timer = setTimeout(() => {
      fitView({ padding: 0.2, duration: 400 });
    }, 50);

    return () => clearTimeout(timer);
  }, [graph, activeStateIds, fitView, setNodes, setEdges]);

  return (
    <div className={className ?? 'w-full h-80 bg-slate-50/50 dark:bg-slate-900/30 rounded-lg border'}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={2}
      >
        <Background color="#cbd5e1" gap={16} size={1} />
        <Controls showInteractive={false} className="bg-white/80 dark:bg-slate-800/80 shadow-xs" />
      </ReactFlow>
    </div>
  );
}

export interface AutomataViewerProps {
  graph: GraphJsonDto;
  activeStateIds?: string[];
  className?: string;
}

// visualizador de automatas finitos interactivo basado en react flow
export function AutomataViewer({ graph, activeStateIds, className }: AutomataViewerProps) {
  return (
    <ReactFlowProvider>
      <AutomataViewerContent graph={graph} activeStateIds={activeStateIds} className={className} />
    </ReactFlowProvider>
  );
}
