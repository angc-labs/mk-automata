import * as React from 'react';
import { NotebookGridHome, NotebookView, useNotebookStore } from '@/features/notebook';
import { useRouter } from '@/hooks/use-router';

// componente raiz de la aplicacion que gestiona el enrutamiento a notebooks individuales
export default function App() {
  const { pathname, navigate } = useRouter();
  const store = useNotebookStore();

  const isAutomataView = pathname.startsWith('/automata');

  React.useEffect(() => {
    if (pathname.startsWith('/automata')) {
      const match = pathname.match(/^\/automata\/([^/]+)/);
      const urlId = match ? match[1] : null;

      if (urlId) {
        const found = store.notebooks.find((n) => n.id === urlId);
        if (found && store.activeNotebookId !== urlId) {
          store.setActiveNotebookId(urlId);
        } else if (!found && store.notebooks.length > 0) {
          navigate(`/automata/${store.notebooks[0].id}`);
        }
      } else if (store.activeNotebookId) {
        navigate(`/automata/${store.activeNotebookId}`);
      }
    }
  }, [pathname, store.notebooks, store.activeNotebookId, navigate]);

  const handleOpenNotebook = (id: string) => {
    store.setActiveNotebookId(id);
    navigate(`/automata/${id}`);
  };

  const handleCreateNotebook = () => {
    const newId = store.createNewNotebook();
    store.setActiveNotebookId(newId);
    navigate(`/automata/${newId}`);
  };

  return (
    <div className="min-h-screen bg-[#050507] font-mono text-slate-100">
      {isAutomataView ? (
        <NotebookView store={store} onBackToHome={() => navigate('/')} />
      ) : (
        <NotebookGridHome
          store={store}
          onOpenNotebook={handleOpenNotebook}
          onCreateNotebook={handleCreateNotebook}
        />
      )}
    </div>
  );
}
