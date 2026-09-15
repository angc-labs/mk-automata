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
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#181a22]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            title="Volver a mis notebooks"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232731] bg-[#0c0d12] hover:bg-[#161822] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Notebooks</span>
          </button>

          <div
            onClick={onBackToHome}
            className="text-amber-500 font-bold text-sm tracking-tight cursor-pointer hover:opacity-80 transition-opacity select-none"
          >
            mk-automata
          </div>

          <span className="text-slate-600 select-none">/</span>

          {editingTitle ? (
            <form onSubmit={handleSaveTitle} className="flex items-center gap-1">
              <input
                type="text"
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                autoFocus
                className="bg-[#050507] border border-amber-500/80 rounded px-2 py-0.5 text-xs text-slate-100 focus:outline-none"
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
              onClick={() => setEditingTitle(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
              title="Clic para renombrar notebook"
            >
              <span className="font-semibold">{currentNotebook.title}</span>
              <Edit2 className="w-3 h-3 text-slate-500" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setBatchOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232731] bg-[#0f1117] hover:bg-[#161822] px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Procesar Lote</span>
          </button>

          <button
            onClick={clearNotebook}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232731] bg-[#0f1117] hover:bg-[#161822] px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Limpiar</span>
          </button>

          <button
            onClick={() => addCell()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-slate-200 text-black font-semibold px-3.5 py-1.5 text-xs transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar Celda</span>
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
