import { Handle, type NodeProps, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';

export interface StateNodeData {
  label: string;
  isInitial: boolean;
  isAccepting: boolean;
  isActive: boolean;
}

// renderiza un nodo de estado con estilo visual dark y doble circulo
export function StateNode({ data }: NodeProps) {
  const nodeData = data as unknown as StateNodeData;
  const { label, isInitial, isAccepting, isActive } = nodeData;

  const getVariantClasses = () => {
    if (isActive) {
      return 'border-amber-500 text-amber-400 bg-amber-950/40 ring-4 ring-amber-500/40 animate-pulse';
    }
    if (isAccepting) {
      return 'border-amber-500 text-amber-400 bg-amber-950/20';
    }
    if (isInitial) {
      return 'border-emerald-500 text-emerald-400 bg-emerald-950/20';
    }
    return 'border-slate-700 text-slate-300 bg-slate-900/60 hover:border-slate-500';
  };

  return (
    <div className="relative flex items-center justify-center">
      {isInitial && (
        <div className="absolute -left-10 flex items-center text-emerald-500 font-mono text-sm select-none pointer-events-none">
          <span className="w-5 h-[2px] bg-emerald-500 mr-[-2px]"></span>
          <span>▶</span>
        </div>
      )}

      <Handle type="target" position={Position.Left} className="w-2 h-2 opacity-0" />
      <Handle type="target" position={Position.Top} id="top-target" className="w-2 h-2 opacity-0" />

      <div
        className={cn(
          'w-13 h-13 rounded-full flex items-center justify-center font-mono text-xs font-semibold border-2 transition-all duration-300',
          getVariantClasses()
        )}
      >
        {isAccepting ? (
          <div
            className={cn(
              'w-10 h-10 rounded-full border-2 flex items-center justify-center',
              isActive ? 'border-amber-400' : 'border-amber-500/80'
            )}
          >
            {label}
          </div>
        ) : (
          label
        )}
      </div>

      <Handle type="source" position={Position.Right} className="w-2 h-2 opacity-0" />
      <Handle type="source" position={Position.Bottom} id="bottom-source" className="w-2 h-2 opacity-0" />
    </div>
  );
}
