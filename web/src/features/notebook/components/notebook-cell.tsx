import * as React from 'react';
import { AutomataEngine, type AutomataBundle } from 'mk-automata-lib';
import { AutomataViewer, SimulationPlayer } from '@/modules/automata';
import { Check, Copy, Edit2, Trash2 } from 'lucide-react';
import type { AutomatonViewType, NotebookCellData } from '../types';

interface NotebookCellProps {
  cell: NotebookCellData;
  index: number;
  onUpdate: (patch: Partial<NotebookCellData>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

// celda de autómata interactiva con estetica oscura inspirada en jupyter
export function NotebookCell({
  cell,
  index,
  onUpdate,
  onDuplicate,
  onDelete,
}: NotebookCellProps) {
  const [stepIndex, setStepIndex] = React.useState(0);
  const [isEditingTitle, setIsEditingTitle] = React.useState(false);
  const [titleValue, setTitleValue] = React.useState(cell.title ?? `Celda ${index + 1}`);

  React.useEffect(() => {
    setTitleValue(cell.title ?? `Celda ${index + 1}`);
  }, [cell.title, index]);

  const handleSaveTitle = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const finalTitle = titleValue.trim() || `Celda ${index + 1}`;
    onUpdate({ title: finalTitle });
    setIsEditingTitle(false);
  };

  const compilation = React.useMemo<{ bundle: AutomataBundle | null; error: string | null }>(() => {
    try {
      if (!cell.regex.trim()) return { bundle: null, error: null };
      const bundle = AutomataEngine.compile(cell.regex);
      return { bundle, error: null };
    } catch (err) {
      return { bundle: null, error: err instanceof Error ? err.message : String(err) };
    }
  }, [cell.regex]);

  const simulation = React.useMemo(() => {
    if (!compilation.bundle || !cell.inputString) return null;
    try {
      const automaton =
        cell.selectedTab === 'nfa'
          ? compilation.bundle.nfa
          : cell.selectedTab === 'dfa'
          ? compilation.bundle.dfaSubset
          : cell.selectedTab === 'directDfa'
          ? compilation.bundle.dfaDirect
          : compilation.bundle.dfaMinimized;

      return AutomataEngine.simulate(automaton, cell.inputString);
    } catch {
      return null;
    }
  }, [compilation.bundle, cell.selectedTab, cell.inputString]);

  React.useEffect(() => {
    setStepIndex(0);
  }, [cell.regex, cell.inputString, cell.selectedTab]);

  const activeGraph = React.useMemo(() => {
    if (!compilation.bundle) return null;
    switch (cell.selectedTab) {
      case 'nfa':
        return compilation.bundle.jsonGraph.nfa;
      case 'dfa':
        return compilation.bundle.jsonGraph.dfa;
      case 'directDfa':
        return compilation.bundle.jsonGraph.directDfa;
      case 'minDfa':
      default:
        return compilation.bundle.jsonGraph.minDfa;
    }
  }, [compilation.bundle, cell.selectedTab]);

  const currentStep = simulation?.executionSteps[stepIndex];

  const activeStates = React.useMemo(() => {
    if (!currentStep) return [];
    return currentStep.currentStates;
  }, [currentStep]);

  const activeTransition = React.useMemo(() => {
    if (!currentStep || stepIndex === 0 || !currentStep.previousStates) return undefined;
    return {
      source: currentStep.previousStates,
      target: currentStep.currentStates,
      symbol: currentStep.consumedSymbol,
    };
  }, [currentStep, stepIndex]);

  const tabs: { id: AutomatonViewType; label: string }[] = [
    { id: 'minDfa', label: 'AFD Mínimo (Hopcroft)' },
    { id: 'dfa', label: 'AFD Subconjuntos' },
    { id: 'directDfa', label: 'AFD Directo' },
    { id: 'nfa', label: 'AFN Thompson' },
  ];

  return (
    <div className="rounded-2xl border border-[#1b1e27] bg-[#0c0d12] p-5 space-y-4 shadow-md">
      <div className="flex items-center justify-between">
        {isEditingTitle ? (
          <form onSubmit={handleSaveTitle} className="inline-flex items-center gap-1.5">
            <span className="text-xs font-mono text-slate-500">[{index + 1}]</span>
            <input
              type="text"
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              autoFocus
              onBlur={() => handleSaveTitle()}
              className="bg-[#050507] border border-amber-500/80 rounded px-2 py-0.5 text-xs font-mono text-slate-100 focus:outline-none"
            />
            <button
              type="submit"
              className="p-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <div
            onClick={() => setIsEditingTitle(true)}
            title="Clic para editar título de celda"
            className="inline-flex items-center gap-2 rounded-md border border-[#232731] bg-[#12141c] hover:border-amber-500/50 hover:bg-[#181a24] px-3 py-1 text-xs font-mono text-slate-300 cursor-pointer transition-colors select-none group"
          >
            <span className="text-slate-500">[{index + 1}]</span>
            <span className="font-semibold text-slate-200 group-hover:text-amber-300">
              {cell.title ?? `Celda ${index + 1}`}
            </span>
            <Edit2 className="w-3 h-3 text-slate-500 group-hover:text-amber-400" />
          </div>
        )}

        <div className="flex items-center gap-1">
          <button
            onClick={onDuplicate}
            title="Duplicar celda"
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            title="Eliminar celda"
            className="p-1.5 rounded-md text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-mono text-slate-400">Expresión Regular (r)</label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={cell.regex}
              onChange={(e) => onUpdate({ regex: e.target.value })}
              placeholder="Ej: (a|b)*abb"
              className="w-full rounded-lg border border-[#1f222b] bg-[#07080a] px-3 py-2 pr-16 text-xs font-mono text-slate-100 placeholder:text-slate-600 focus:border-slate-500 focus:outline-none transition-colors"
            />
            <span className="absolute right-2 rounded border border-[#232731] bg-[#14161f] px-2 py-0.5 text-[11px] font-mono text-slate-400 select-none">
              RegEx
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-mono text-slate-400">Cadena a evaluar (w)</label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={cell.inputString}
              onChange={(e) => onUpdate({ inputString: e.target.value })}
              placeholder="Ej: ababb"
              className="w-full rounded-lg border border-[#1f222b] bg-[#07080a] px-3 py-2 pr-20 text-xs font-mono text-slate-100 placeholder:text-slate-600 focus:border-slate-500 focus:outline-none transition-colors"
            />
            {simulation && (
              <span
                className={`absolute right-2 rounded border px-2 py-0.5 text-[11px] font-mono select-none ${
                  simulation.accepted
                    ? 'border-emerald-800/80 bg-emerald-950/40 text-emerald-400'
                    : 'border-red-800/80 bg-red-950/40 text-red-400'
                }`}
              >
                {simulation.accepted ? 'Válida' : 'Inválida'}
              </span>
            )}
          </div>
        </div>
      </div>

      {compilation.error && (
        <div className="rounded-lg border border-red-900/60 bg-red-950/20 p-3 text-xs font-mono text-red-400">
          {compilation.error}
        </div>
      )}

      {!cell.regex.trim() && (
        <div className="rounded-xl border border-dashed border-[#1e212b] bg-[#07080a] py-10 px-4 text-center space-y-1 select-none">
          <p className="text-xs font-mono text-slate-500">
            Celda vacía. Ingresa una expresión regular para generar el autómata.
          </p>
        </div>
      )}

      {compilation.bundle && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="inline-flex rounded-lg border border-[#232731] bg-[#12141c] p-1 gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onUpdate({ selectedTab: tab.id })}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                    cell.selectedTab === tab.id
                      ? 'bg-[#222735] text-white font-medium shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center rounded-lg border border-[#2d2518] bg-[#17140f] px-3 py-1.5 text-xs font-mono text-amber-400">
              <span>Postfix:&nbsp;</span>
              <span className="font-semibold">{compilation.bundle.postfix}</span>
            </div>
          </div>

          {activeGraph && (
            <AutomataViewer
              graph={activeGraph}
              activeStateIds={activeStates}
              activeTransition={activeTransition}
              className="w-full h-[440px]"
            />
          )}

          <SimulationPlayer
            simulation={simulation}
            currentStepIndex={stepIndex}
            onStepChange={setStepIndex}
          />
        </div>
      )}
    </div>
  );
}
