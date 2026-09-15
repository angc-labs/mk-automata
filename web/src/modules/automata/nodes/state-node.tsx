import { Handle, type NodeProps, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';

export interface StateNodeData {
  label: string;
  isInitial: boolean;
  isAccepting: boolean;
  isActive: boolean;
}

// renderiza un estado individual con soporte para aceptacion e iluminacion activa
export function StateNode({ data }: NodeProps) {
  const nodeData = data as unknown as StateNodeData;
  const { label, isInitial, isAccepting, isActive } = nodeData;

  return (
    <div className="relative flex items-center justify-center">
      {isInitial && (
        <div className="absolute -left-6 flex items-center text-primary font-bold text-base select-none">
          ➜
        </div>
      )}

      <Handle type="target" position={Position.Left} className="w-1.5 h-1.5 opacity-0" />
      <Handle type="target" position={Position.Top} id="top-target" className="w-1.5 h-1.5 opacity-0" />

      <div
        className={cn(
          'w-12 h-12 rounded-full flex items-center justify-center text-xs font-mono font-medium transition-all duration-300 shadow-sm',
          isActive
            ? 'bg-emerald-500 text-white ring-4 ring-emerald-300/80 scale-110 shadow-md font-bold'
            : 'bg-card text-card-foreground border-2 border-slate-700 dark:border-slate-300'
        )}
      >
        {isAccepting ? (
          <div
            className={cn(
              'w-9 h-9 rounded-full border-2 flex items-center justify-center',
              isActive ? 'border-white' : 'border-slate-700 dark:border-slate-300'
            )}
          >
            {label}
          </div>
        ) : (
          label
        )}
      </div>

      <Handle type="source" position={Position.Right} className="w-1.5 h-1.5 opacity-0" />
      <Handle type="source" position={Position.Bottom} id="bottom-source" className="w-1.5 h-1.5 opacity-0" />
    </div>
  );
}
