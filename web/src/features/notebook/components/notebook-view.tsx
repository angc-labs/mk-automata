import * as React from 'react';
import { useNotebookStore } from '../hooks/use-notebook-store';
import { EmptyNotebook } from './empty-notebook';
import { NotebookCell } from './notebook-cell';
import { BatchDialog } from './batch-dialog';
import { NotebookSelector } from './notebook-selector';
import { FileText, Plus, Trash2 } from 'lucide-react';

// vista principal del entorno interactivo de notebooks
export function NotebookView() {
  const {
    notebooks,
    currentNotebook,
    activeNotebookId,
    setActiveNotebookId,
    addCell,
    updateCell,
    removeCell,
    duplicateCell,
    clearNotebook,
    createNewNotebook,
    renameNotebook,
    deleteNotebook,
  } = useNotebookStore();

  const [batchOpen, setBatchOpen] = React.useState(false);

  const handleBatchImport = (regexes: string[]) => {
    regexes.forEach((r) => addCell(r, ''));
  };

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 font-mono px-4 py-5 max-w-6xl mx-auto space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#181a22]">
        <div className="text-amber-500 font-bold text-sm tracking-tight select-none">
          mk-automata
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
            onClick={() => createNewNotebook()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232731] bg-[#0f1117] hover:bg-[#161822] px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-slate-400" />
            <span>Nuevo Cuaderno</span>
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

      <NotebookSelector
        notebooks={notebooks}
        activeNotebookId={activeNotebookId}
        onSelectNotebook={setActiveNotebookId}
        onCreateNotebook={() => createNewNotebook()}
        onDeleteNotebook={deleteNotebook}
        onRenameNotebook={renameNotebook}
      />

      <main className="space-y-6 pt-1">
        {currentNotebook.cells.length === 0 ? (
          <EmptyNotebook onCreateAutomaton={() => addCell('(a|b)*abb', 'ababb')} />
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
