import * as React from 'react';
import { Button } from '@/components/ui/button';
import { useNotebookStore } from '../hooks/use-notebook-store';
import { EmptyNotebook } from './empty-notebook';
import { NotebookCell } from './notebook-cell';
import { BatchDialog } from './batch-dialog';
import { Plus, FileText, Trash2, BookOpen } from 'lucide-react';

// vista principal del entorno interactivo de notebooks
export function NotebookView() {
  const {
    currentNotebook,
    addCell,
    updateCell,
    removeCell,
    duplicateCell,
    clearNotebook,
    createNewNotebook,
  } = useNotebookStore();

  const [batchOpen, setBatchOpen] = React.useState(false);

  const handleBatchImport = (regexes: string[]) => {
    regexes.forEach((r) => addCell(r, ''));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-xs">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{currentNotebook.title}</h1>
            <p className="text-xs text-muted-foreground">
              Laboratorio de experimentación de autómatas finitos
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setBatchOpen(true)}>
            <FileText className="mr-1.5 h-3.5 w-3.5" /> Procesar Lote
          </Button>

          <Button variant="outline" size="sm" onClick={() => createNewNotebook()}>
            Nuevo Cuaderno
          </Button>

          {currentNotebook.cells.length > 0 && (
            <>
              <Button variant="ghost" size="sm" onClick={clearNotebook} className="text-muted-foreground hover:text-red-500">
                <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Limpiar
              </Button>

              <Button size="sm" onClick={() => addCell()}>
                <Plus className="mr-1.5 h-4 w-4" /> Agregar Celda
              </Button>
            </>
          )}
        </div>
      </header>

      <main className="space-y-6">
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

            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={() => addCell()} className="border-dashed">
                <Plus className="mr-2 h-4 w-4" /> Agregar otra celda
              </Button>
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
