import { NotebookGridHome, NotebookView, useNotebookStore } from '@/features/notebook';
import { useRouter } from '@/hooks/use-router';

// componente raiz de la aplicacion que conmuta entre la grilla y la vista de automata
export default function App() {
  const { pathname, navigate } = useRouter();
  const store = useNotebookStore();

  const isAutomataView = pathname.startsWith('/automata');

  const handleOpenNotebook = (id: string) => {
    store.setActiveNotebookId(id);
    navigate('/automata');
  };

  const handleCreateNotebook = () => {
    const newId = store.createNewNotebook();
    store.setActiveNotebookId(newId);
    navigate('/automata');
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
