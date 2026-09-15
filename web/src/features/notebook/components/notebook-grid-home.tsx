import * as React from 'react';
import type { useNotebookStore } from '../hooks/use-notebook-store';
import { BookOpen, Copy, Plus, Trash2, ArrowRight, Clock, Edit2, Check } from 'lucide-react';

interface NotebookGridHomeProps {
  store: ReturnType<typeof useNotebookStore>;
  onOpenNotebook: (id: string) => void;
  onCreateNotebook: () => void;
}

// renderiza la pantalla de inicio con la grilla de cuadernos del usuario
export function NotebookGridHome({
  store,
  onOpenNotebook,
  onCreateNotebook,
}: NotebookGridHomeProps) {
  const { notebooks, deleteNotebook, duplicateNotebook, renameNotebook } = store;
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editingTitle, setEditingTitle] = React.useState('');

  const handleStartRename = (e: React.MouseEvent, id: string, currentTitle: string) => {
    e.stopPropagation();
    setEditingId(id);
    setEditingTitle(currentTitle);
  };

  const handleSaveRename = (e: React.MouseEvent | React.FormEvent, id: string) => {
    e.stopPropagation();
    if (editingTitle.trim()) {
      renameNotebook(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteNotebook(id);
  };

  const handleDuplicate = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    duplicateNotebook(id);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 font-mono px-4 py-6 max-w-6xl mx-auto space-y-8">
      <header className="flex items-center justify-between pb-4 border-b border-[#181a22]">
        <div className="text-amber-500 font-bold text-base tracking-tight select-none">
          mk-automata
        </div>

        <button
          onClick={onCreateNotebook}
          className="inline-flex items-center gap-2 rounded-lg bg-white hover:bg-slate-200 text-black font-semibold px-4 py-2 text-xs transition-colors cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Cuaderno</span>
        </button>
      </header>

      <section className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Mis Cuadernos
          </h1>
          <span className="text-xs text-slate-400">
            {notebooks.length} cuaderno{notebooks.length !== 1 ? 's' : ''} registrado{notebooks.length !== 1 ? 's' : ''}
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Selecciona un cuaderno para abrir la vista interactiva de autómatas o crea uno nuevo.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <button
          onClick={onCreateNotebook}
          className="h-56 rounded-2xl border-2 border-dashed border-[#1f222b] hover:border-amber-500/50 bg-[#0a0b10] hover:bg-[#0f1118] p-6 flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-amber-400 transition-all cursor-pointer group shadow-xs"
        >
          <div className="w-12 h-12 rounded-full border border-[#232731] group-hover:border-amber-500/50 bg-[#12141c] flex items-center justify-center transition-colors">
            <Plus className="w-6 h-6" />
          </div>
          <div className="text-center">
            <span className="text-sm font-semibold text-slate-200 group-hover:text-amber-300 block">
              Crear Nuevo Cuaderno
            </span>
            <span className="text-xs text-slate-400 mt-1 block">
              Inicia con una celda de autómata
            </span>
          </div>
        </button>

        {notebooks.map((nb) => {
          const isEditing = editingId === nb.id;
          const formattedDate = new Date(nb.updatedAt).toLocaleDateString('es-ES', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div
              key={nb.id}
              onClick={() => onOpenNotebook(nb.id)}
              className="h-56 rounded-2xl border border-[#1b1e27] hover:border-amber-500/40 bg-[#0c0d12] hover:bg-[#0f1117] p-5 flex flex-col justify-between transition-all cursor-pointer group shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <BookOpen className="w-4 h-4 text-amber-500 shrink-0" />
                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleSaveRename(e, nb.id)}
                        className="flex items-center gap-1 flex-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          autoFocus
                          className="w-full bg-[#050507] border border-amber-500/80 rounded px-2 py-0.5 text-xs text-slate-100 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="p-1 text-emerald-400 hover:text-emerald-300"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <span className="font-semibold text-sm text-slate-100 truncate group-hover:text-amber-300 transition-colors">
                        {nb.title}
                      </span>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => handleStartRename(e, nb.id, nb.title)}
                        title="Renombrar cuaderno"
                        className="p-1 rounded text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDuplicate(e, nb.id)}
                        title="Duplicar cuaderno"
                        className="p-1 rounded text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {notebooks.length > 1 && (
                        <button
                          onClick={(e) => handleDelete(e, nb.id)}
                          title="Eliminar cuaderno"
                          className="p-1 rounded text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {nb.cells.length === 0 ? (
                    <span className="text-[11px] text-slate-400 italic">
                      Cuaderno sin celdas
                    </span>
                  ) : (
                    nb.cells.slice(0, 3).map((cell, cIdx) => (
                      <span
                        key={cIdx}
                        className="rounded border border-[#232731] bg-[#12141c] px-2 py-0.5 text-[10px] text-slate-300 font-mono"
                      >
                        {cell.regex || 'vacío'}
                      </span>
                    ))
                  )}
                  {nb.cells.length > 3 && (
                    <span className="text-[10px] text-slate-400 self-center">
                      +{nb.cells.length - 3} más
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#181a22] flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1 text-[11px]">
                  <Clock className="w-3 h-3" />
                  {formattedDate}
                </span>

                <span className="inline-flex items-center gap-1 text-slate-300 group-hover:text-amber-400 font-medium transition-colors">
                  <span>Abrir</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
