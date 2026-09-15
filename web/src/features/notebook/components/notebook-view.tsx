import * as React from 'react';
import { useNotebookStore, type NotebookStoreState } from '../hooks/use-notebook-store';
import { EmptyNotebook } from './empty-notebook';
import { NotebookCell } from './notebook-cell';
import { BatchDialog } from './batch-dialog';
import { ArrowLeft, FileText, Plus, Trash2, Edit2, Check } from 'lucide-react';

interface NotebookViewProps {
  store?: NotebookStoreState;
  onBackToHome: () => void;
}

// vista interactiva de simulacion y edicion de automatas en celdas
export function NotebookView({ store: propsStore, onBackToHome }: NotebookViewProps) {
  const defaultStore = useNotebookStore();
  const store = propsStore ?? defaultStore;
  const {
    currentNotebook,
    addCell,
    updateCell,
    removeCell,
    duplicateCell,
    clearNotebook,
    renameNotebook,
  } = store;

  const [batchOpen, setBatchOpen] = React.useState(false);
  const [editingTitle, setEditingTitle] = React.useState(false);
  const [titleValue, setTitleValue] = React.useState(currentNotebook.title);

  React.useEffect(() => {
    setTitleValue(currentNotebook.title);
  }, [currentNotebook.title]);

  const handleBatchImport = (regexes: string[]) => {
    regexes.forEach((r) => addCell(r, ''));
  };

  const handleSaveTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (titleValue.trim()) {
      renameNotebook(currentNotebook.id, titleValue.trim());
    }
    setEditingTitle(false);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 font-mono px-4 py-5 max-w-6xl mx-auto space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#181a22]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onBackToHome}
            title="Volver a mis notebooks"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232731] bg-[#0c0d12] hover:bg-[#161822] h-8 px-2.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Notebooks</span>
          </button>

          <div
            onClick={onBackToHome}
            className="text-amber-500 font-bold text-sm tracking-tight cursor-pointer hover:opacity-80 transition-opacity select-none shrink-0"
          >
            mk-automata
          </div>

          <span className="text-slate-600 select-none shrink-0">/</span>

          {editingTitle ? (
            <form onSubmit={handleSaveTitle} className="flex items-center gap-1 min-w-0 flex-1">
              <input
                type="text"
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                autoFocus
                className="w-full bg-[#050507] border border-amber-500/80 rounded px-2 py-0.5 text-xs text-slate-100 focus:outline-none"
              />
              <button
                type="submit"
                className="p-1 text-emerald-400 hover:text-emerald-300 cursor-pointer shrink-0"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div
              onClick={() => setEditingTitle(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-400 transition-colors cursor-pointer min-w-0 truncate"
              title="Clic para renombrar notebook"
            >
              <span className="font-semibold truncate">{currentNotebook.title}</span>
              <Edit2 className="w-3 h-3 text-slate-500 shrink-0" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setBatchOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#232731] bg-[#0f1117] hover:bg-[#161822] h-8 px-3 text-xs text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="hidden sm:inline">Procesar </span>
            <span>Lote</span>
          </button>

          <button
            onClick={clearNotebook}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#232731] bg-[#0f1117] hover:bg-[#161822] h-8 px-3 text-xs text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Limpiar</span>
          </button>

          <button
            onClick={() => addCell()}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg bg-white hover:bg-slate-200 text-black font-semibold h-8 px-3.5 text-xs transition-colors cursor-pointer shadow-sm whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Agregar </span>
            <span>Celda</span>
          </button>
        </div>
      </header>

      <main className="space-y-6 pt-1">
        {currentNotebook.cells.length === 0 ? (
          <EmptyNotebook onCreateAutomaton={() => addCell()} />
        ) : (
          <>
            {currentNotebook.cells.map((cell, idx) => (
              <NotebookCell
                key={cell.id}
                cell={cell}
                index={idx}
                onUpdate={(patch) => updateCell(cell.id, patch)}
                onDuplicate={() => duplicateCell(cell.id)}
                onDelete={() => removeCell(cell.id)}
              />
            ))}

            <div className="flex justify-center pt-2 pb-6">
              <button
                onClick={() => addCell()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#232731] bg-[#0c0d12] hover:bg-[#141620] px-5 py-2 text-xs font-mono text-slate-300 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4 text-slate-400" />
                <span>Agregar otra celda</span>
              </button>
            </div>
          </>
        )}
      </main>

      <BatchDialog
        open={batchOpen}
        onOpenChange={setBatchOpen}
        onImportLines={handleBatchImport}
      />
    </div>
  );
}
