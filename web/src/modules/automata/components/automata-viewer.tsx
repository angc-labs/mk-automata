import * as React from 'react';
import type { GraphJsonDto } from 'mk-automata-lib';
import {
  Background,
  BackgroundVariant,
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
import { Plus, Minus, Maximize2 } from 'lucide-react';

const nodeTypes: NodeTypes = {
  state: StateNode,
};

interface AutomataViewerContentProps {
  graph: GraphJsonDto;
  activeStateIds?: string[];
  className?: string;
}

// contenido interno con fondo punteado y controles oscuros
function AutomataViewerContent({
  graph,
  activeStateIds = [],
  className,
}: AutomataViewerContentProps) {
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  React.useEffect(() => {
    const { nodes: flowNodes, edges: flowEdges } = convertGraphToFlow(graph, activeStateIds);
    setNodes(flowNodes);
    setEdges(flowEdges);

    const timer = setTimeout(() => {
      fitView({ padding: 0.25, duration: 300 });
    }, 40);

    return () => clearTimeout(timer);
  }, [graph, activeStateIds, fitView, setNodes, setEdges]);

  return (
    <div className={className ?? 'relative w-full h-96 bg-[#07080a] rounded-xl border border-[#1a1d24] overflow-hidden'}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={2.5}
      >
        <Background variant={BackgroundVariant.Dots} color="#1f2430" gap={18} size={1.2} />
      </ReactFlow>

      <div className="absolute left-4 bottom-4 z-10 flex flex-col rounded-lg border border-[#232731] bg-[#101217]/90 backdrop-blur-xs shadow-md">
        <button
          onClick={() => zoomIn({ duration: 200 })}
          title="Acercar"
          className="p-2 text-slate-400 hover:text-white transition-colors border-b border-[#232731] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => zoomOut({ duration: 200 })}
          title="Alejar"
          className="p-2 text-slate-400 hover:text-white transition-colors border-b border-[#232731] cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => fitView({ padding: 0.25, duration: 300 })}
          title="Ajustar vista"
          className="p-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="absolute right-4 bottom-4 z-10 flex items-center gap-1.5 text-[11px] font-mono text-slate-500 select-none pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
        <span>mk-engine · react-flow</span>
      </div>
    </div>
  );
}

export interface AutomataViewerProps {
  graph: GraphJsonDto;
  activeStateIds?: string[];
  className?: string;
}

// visualizador de automatas con estetica dark inspirada en terminal
export function AutomataViewer({ graph, activeStateIds, className }: AutomataViewerProps) {
  return (
    <ReactFlowProvider>
      <AutomataViewerContent graph={graph} activeStateIds={activeStateIds} className={className} />
    </ReactFlowProvider>
  );
}
