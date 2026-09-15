import * as React from 'react';
import type { Notebook } from '../types';
import { BookOpen, Check, Edit2, Plus, Trash2 } from 'lucide-react';

interface NotebookSelectorProps {
  notebooks: Notebook[];
  activeNotebookId: string;
  onSelectNotebook: (id: string) => void;
  onCreateNotebook: () => void;
  onDeleteNotebook: (id: string) => void;
  onRenameNotebook: (id: string, newTitle: string) => void;
}

// barra horizontal que muestra todos los notebooks disponibles y permite seleccionarlos
export function NotebookSelector({
  notebooks,
  activeNotebookId,
  onSelectNotebook,
  onCreateNotebook,
  onDeleteNotebook,
  onRenameNotebook,
}: NotebookSelectorProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState('');

  const startRename = (nb: Notebook, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(nb.id);
    setEditTitle(nb.title);
  };

  const saveRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editTitle.trim()) {
      onRenameNotebook(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-2 pt-1 pb-2">
      <div className="flex items-center justify-between text-xs font-mono text-slate-400">
        <span className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-amber-500" /> Mis Notebooks ({notebooks.length})
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {notebooks.map((nb) => {
          const isActive = nb.id === activeNotebookId;
          const isEditing = editingId === nb.id;

          if (isEditing) {
            return (
              <form
                key={nb.id}
                onSubmit={(e) => saveRename(nb.id, e)}
                className="inline-flex items-center rounded-lg border border-amber-500 bg-[#161822] px-2 py-1 gap-1"
              >
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  autoFocus
                  className="bg-transparent text-xs font-mono text-white focus:outline-none w-28"
                />
                <button type="submit" className="text-emerald-400 hover:text-emerald-300 p-0.5">
                  <Check className="w-3.5 h-3.5" />
                </button>
              </form>
            );
          }

          return (
            <div
              key={nb.id}
              onClick={() => onSelectNotebook(nb.id)}
              className={`group inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-mono transition-all cursor-pointer select-none whitespace-nowrap ${
                isActive
                  ? 'border-amber-500/80 bg-[#161822] text-white shadow-xs'
                  : 'border-[#1e222b] bg-[#0c0d12] text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              <span className="font-medium">{nb.title}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded ${
                  isActive ? 'bg-amber-500/20 text-amber-400' : 'bg-[#181a24] text-slate-500'
                }`}
              >
                {nb.cells.length} {nb.cells.length === 1 ? 'celda' : 'celdas'}
              </span>

              {isActive && (
                <div className="flex items-center gap-1 ml-1 opacity-80 hover:opacity-100">
                  <button
                    onClick={(e) => startRename(nb, e)}
                    title="Renombrar notebook"
                    className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>

                  {notebooks.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNotebook(nb.id);
                      }}
                      title="Eliminar notebook"
                      className="text-slate-400 hover:text-red-400 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <button
          onClick={onCreateNotebook}
          className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#262a36] bg-transparent px-2.5 py-1.5 text-xs font-mono text-slate-400 hover:border-slate-500 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" /> Nuevo
        </button>
      </div>
    </div>
  );
}
