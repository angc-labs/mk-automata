import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Notebook, NotebookCellData } from '../types';

const STORAGE_KEY = 'mk_automata_notebooks_v1';

// crea un notebook de trabajo inicial con identificador unico
function createDefaultNotebook(title = 'Notebook Principal'): Notebook {
  return {
    id: `nb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    updatedAt: Date.now(),
    cells: [],
  };
}

// adaptador de almacenamiento que migra datos legados en array plano al formato zustand
const customStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(name);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return JSON.stringify({
          state: {
            notebooks: parsed,
            activeNotebookId: parsed[0]?.id,
          },
          version: 0,
        });
      }
      return raw;
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
    }
  },
};

export interface NotebookStoreState {
  notebooks: Notebook[];
  activeNotebookId: string;
  currentNotebook: Notebook;
  setActiveNotebookId: (id: string) => void;
  addCell: (regex?: string, inputString?: string, title?: string) => void;
  updateCell: (cellId: string, patch: Partial<NotebookCellData>) => void;
  removeCell: (cellId: string) => void;
  duplicateCell: (cellId: string) => void;
  clearNotebook: () => void;
  createNewNotebook: (title?: string) => string;
  duplicateNotebook: (id: string) => string;
  renameNotebook: (id: string, newTitle: string) => void;
  deleteNotebook: (id: string) => void;
}

const initialNotebook = createDefaultNotebook();

// hook del store de zustand para gestion reactiva y persistente de cuadernos
export const useNotebookStore = create<NotebookStoreState>()(
  persist(
    (set, get) => ({
      notebooks: [initialNotebook],
      activeNotebookId: initialNotebook.id,
      currentNotebook: initialNotebook,

      setActiveNotebookId: (id: string) => {
        set((state) => {
          const found = state.notebooks.find((n) => n.id === id);
          if (!found) return state;
          return {
            activeNotebookId: id,
            currentNotebook: found,
          };
        });
      },

      addCell: (regex = '', inputString = '', title?: string) => {
        set((state) => {
          const targetId = state.activeNotebookId;
          const current = state.notebooks.find((n) => n.id === targetId) ?? state.notebooks[0];
          const newCell: NotebookCellData = {
            id: `cell_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: title ?? `Celda ${current.cells.length + 1}`,
            regex,
            inputString,
            selectedTab: 'minDfa',
          };
          const updatedNotebooks = state.notebooks.map((nb) =>
            nb.id === current.id
              ? {
                  ...nb,
                  updatedAt: Date.now(),
                  cells: [...nb.cells, newCell],
                }
              : nb
          );
          return {
            notebooks: updatedNotebooks,
            currentNotebook: updatedNotebooks.find((n) => n.id === targetId) ?? updatedNotebooks[0],
          };
        });
      },

      updateCell: (cellId: string, patch: Partial<NotebookCellData>) => {
        set((state) => {
          const targetId = state.activeNotebookId;
          const updatedNotebooks = state.notebooks.map((nb) =>
            nb.id === targetId
              ? {
                  ...nb,
                  updatedAt: Date.now(),
                  cells: nb.cells.map((c) => (c.id === cellId ? { ...c, ...patch } : c)),
                }
              : nb
          );
          return {
            notebooks: updatedNotebooks,
            currentNotebook: updatedNotebooks.find((n) => n.id === targetId) ?? updatedNotebooks[0],
          };
        });
      },

      removeCell: (cellId: string) => {
        set((state) => {
          const targetId = state.activeNotebookId;
          const updatedNotebooks = state.notebooks.map((nb) =>
            nb.id === targetId
              ? {
                  ...nb,
                  updatedAt: Date.now(),
                  cells: nb.cells.filter((c) => c.id !== cellId),
                }
              : nb
          );
          return {
            notebooks: updatedNotebooks,
            currentNotebook: updatedNotebooks.find((n) => n.id === targetId) ?? updatedNotebooks[0],
          };
        });
      },

      duplicateCell: (cellId: string) => {
        set((state) => {
          const targetId = state.activeNotebookId;
          const current = state.notebooks.find((n) => n.id === targetId);
          if (!current) return state;

          const original = current.cells.find((c) => c.id === cellId);
          if (!original) return state;

          const copy: NotebookCellData = {
            ...original,
            id: `cell_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          };

          const index = current.cells.findIndex((c) => c.id === cellId);
          const newCells = [...current.cells];
          newCells.splice(index + 1, 0, copy);

          const updatedNotebooks = state.notebooks.map((nb) =>
            nb.id === current.id
              ? {
                  ...nb,
                  updatedAt: Date.now(),
                  cells: newCells,
                }
              : nb
          );

          return {
            notebooks: updatedNotebooks,
            currentNotebook: updatedNotebooks.find((n) => n.id === targetId) ?? updatedNotebooks[0],
          };
        });
      },

      clearNotebook: () => {
        set((state) => {
          const targetId = state.activeNotebookId;
          const updatedNotebooks = state.notebooks.map((nb) =>
            nb.id === targetId
              ? {
                  ...nb,
                  updatedAt: Date.now(),
                  cells: [],
                }
              : nb
          );
          return {
            notebooks: updatedNotebooks,
            currentNotebook: updatedNotebooks.find((n) => n.id === targetId) ?? updatedNotebooks[0],
          };
        });
      },

      createNewNotebook: (title?: string) => {
        const nb = createDefaultNotebook(title ?? `Notebook ${get().notebooks.length + 1}`);
        set((state) => ({
          notebooks: [...state.notebooks, nb],
          activeNotebookId: nb.id,
          currentNotebook: nb,
        }));
        return nb.id;
      },

      duplicateNotebook: (id: string) => {
        const original = get().notebooks.find((n) => n.id === id);
        if (!original) return '';
        const copy: Notebook = {
          ...original,
          id: `nb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: `${original.title} (copia)`,
          updatedAt: Date.now(),
          cells: original.cells.map((c) => ({
            ...c,
            id: `cell_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          })),
        };
        set((state) => ({
          notebooks: [...state.notebooks, copy],
        }));
        return copy.id;
      },

      renameNotebook: (id: string, newTitle: string) => {
        set((state) => {
          const updatedNotebooks = state.notebooks.map((nb) =>
            nb.id === id ? { ...nb, title: newTitle, updatedAt: Date.now() } : nb
          );
          return {
            notebooks: updatedNotebooks,
            currentNotebook: updatedNotebooks.find((n) => n.id === state.activeNotebookId) ?? updatedNotebooks[0],
          };
        });
      },

      deleteNotebook: (id: string) => {
        set((state) => {
          if (state.notebooks.length <= 1) return state;
          const remaining = state.notebooks.filter((nb) => nb.id !== id);
          const nextActiveId = state.activeNotebookId === id ? remaining[0].id : state.activeNotebookId;
          return {
            notebooks: remaining,
            activeNotebookId: nextActiveId,
            currentNotebook: remaining.find((n) => n.id === nextActiveId) ?? remaining[0],
          };
        });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => customStorage),
      partialize: (state) => ({
        notebooks: state.notebooks,
        activeNotebookId: state.activeNotebookId,
      } as unknown as NotebookStoreState),
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (!state.notebooks || state.notebooks.length === 0) {
            const nb = createDefaultNotebook();
            useNotebookStore.setState({
              notebooks: [nb],
              activeNotebookId: nb.id,
              currentNotebook: nb,
            });
          } else {
            const current =
              state.notebooks.find((n) => n.id === state.activeNotebookId) ?? state.notebooks[0];
            useNotebookStore.setState({
              currentNotebook: current,
            });
          }
        }
      },
    }
  )
);
