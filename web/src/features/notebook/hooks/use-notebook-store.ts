import * as React from 'react';
import type { Notebook, NotebookCellData } from '../types';

const STORAGE_KEY = 'mk_automata_notebooks_v1';

// crea un cuaderno de trabajo inicial con identificador unico
function createDefaultNotebook(title = 'Cuaderno Principal'): Notebook {
  return {
    id: `nb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    updatedAt: Date.now(),
    cells: [
      {
        id: `cell_${Date.now()}`,
        regex: '(a|b)*abb',
        inputString: 'ababb',
        selectedTab: 'minDfa',
      },
    ],
  };
}

// gestiona la persistencia y operaciones del cuaderno en localstorage
export function useNotebookStore() {
  const [notebooks, setNotebooks] = React.useState<Notebook[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
    }
    return [createDefaultNotebook()];
  });

  const [activeNotebookId, setActiveNotebookId] = React.useState<string>(() => notebooks[0].id);

  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notebooks));
    } catch {
    }
  }, [notebooks]);

  const currentNotebook = notebooks.find((n) => n.id === activeNotebookId) ?? notebooks[0];

  const updateCurrentNotebook = (updater: (prev: Notebook) => Notebook) => {
    setNotebooks((prevList) =>
      prevList.map((item) => (item.id === currentNotebook.id ? updater(item) : item))
    );
  };

  const addCell = (regex = '', inputString = '', title?: string) => {
    const newCell: NotebookCellData = {
      id: `cell_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title ?? `Celda ${currentNotebook.cells.length + 1}`,
      regex,
      inputString,
      selectedTab: 'minDfa',
    };

    updateCurrentNotebook((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cells: [...prev.cells, newCell],
    }));
  };

  const updateCell = (cellId: string, patch: Partial<NotebookCellData>) => {
    updateCurrentNotebook((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cells: prev.cells.map((c) => (c.id === cellId ? { ...c, ...patch } : c)),
    }));
  };

  const removeCell = (cellId: string) => {
    updateCurrentNotebook((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cells: prev.cells.filter((c) => c.id !== cellId),
    }));
  };

  const duplicateCell = (cellId: string) => {
    const original = currentNotebook.cells.find((c) => c.id === cellId);
    if (!original) return;

    const copy: NotebookCellData = {
      ...original,
      id: `cell_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };

    const index = currentNotebook.cells.findIndex((c) => c.id === cellId);
    const newCells = [...currentNotebook.cells];
    newCells.splice(index + 1, 0, copy);

    updateCurrentNotebook((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cells: newCells,
    }));
  };

  const clearNotebook = () => {
    updateCurrentNotebook((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cells: [],
    }));
  };

  const createNewNotebook = (title?: string) => {
    const nb = createDefaultNotebook(title ?? `Cuaderno ${notebooks.length + 1}`);
    setNotebooks((prev) => [...prev, nb]);
    setActiveNotebookId(nb.id);
    return nb.id;
  };

  const duplicateNotebook = (id: string) => {
    const original = notebooks.find((n) => n.id === id);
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
    setNotebooks((prev) => [...prev, copy]);
    return copy.id;
  };

  const renameNotebook = (id: string, newTitle: string) => {
    setNotebooks((prev) =>
      prev.map((nb) => (nb.id === id ? { ...nb, title: newTitle, updatedAt: Date.now() } : nb))
    );
  };

  const deleteNotebook = (id: string) => {
    if (notebooks.length <= 1) return;
    const remaining = notebooks.filter((nb) => nb.id !== id);
    setNotebooks(remaining);
    if (activeNotebookId === id) {
      setActiveNotebookId(remaining[0].id);
    }
  };

  return {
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
    duplicateNotebook,
    renameNotebook,
    deleteNotebook,
  };
}
