import { PlusCircle } from 'lucide-react';

interface EmptyNotebookProps {
  onCreateAutomaton: () => void;
}

// muestra el estado vacio inicial con el boton de creacion de automata
export function EmptyNotebook({ onCreateAutomaton }: EmptyNotebookProps) {
  return (
    <div className="rounded-2xl border border-dashed border-[#232731] bg-[#0c0d12] my-8 p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-sm">

      <div className="space-y-1 max-w-md">
        <h3 className="text-base font-semibold text-white tracking-tight">Tu notebook está vacío</h3>
        <p className="text-xs text-slate-400">
          Comienza agregando una nueva celda para procesar expresiones regulares
        </p>
      </div>

      <button
        onClick={onCreateAutomaton}
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-white hover:bg-slate-200 text-black font-semibold text-xs px-4 py-2 transition-colors cursor-pointer shadow-sm"
      >
        <PlusCircle className="w-4 h-4" />
        <span>Crear un autómata</span>
      </button>
    </div>
  );
}
