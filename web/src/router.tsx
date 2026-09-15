import * as React from 'react';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useNavigate,
  useParams,
  Navigate,
} from '@tanstack/react-router';
import { NotebookGridHome, NotebookView, useNotebookStore } from '@/features/notebook';

// componente raiz de la aplicacion que contiene el contenedor base y el outlet
function RootComponent() {
  return (
    <div className="min-h-screen bg-[#050507] font-mono text-slate-100">
      <Outlet />
    </div>
  );
}

// pagina principal con la grilla de notebooks
function HomePage() {
  const navigate = useNavigate();
  const store = useNotebookStore();

  const handleOpenNotebook = (id: string) => {
    store.setActiveNotebookId(id);
    navigate({ to: '/automata/$notebookId', params: { notebookId: id } });
  };

  const handleCreateNotebook = () => {
    const newId = store.createNewNotebook();
    navigate({ to: '/automata/$notebookId', params: { notebookId: newId } });
  };

  return (
    <NotebookGridHome
      store={store}
      onOpenNotebook={handleOpenNotebook}
      onCreateNotebook={handleCreateNotebook}
    />
  );
}

// pagina de simulador y visualizacion interactiva para un notebook especifico
function AutomataPage() {
  const { notebookId } = useParams({ from: '/automata/$notebookId' });
  const navigate = useNavigate();
  const store = useNotebookStore();

  React.useEffect(() => {
    if (notebookId) {
      const found = store.notebooks.find((n) => n.id === notebookId);
      if (found) {
        if (store.activeNotebookId !== notebookId) {
          store.setActiveNotebookId(notebookId);
        }
      } else if (store.notebooks.length > 0) {
        navigate({
          to: '/automata/$notebookId',
          params: { notebookId: store.notebooks[0].id },
          replace: true,
        });
      } else {
        navigate({ to: '/', replace: true });
      }
    }
  }, [notebookId, store.notebooks, store.activeNotebookId, navigate]);

  return (
    <NotebookView
      store={store}
      onBackToHome={() => navigate({ to: '/' })}
    />
  );
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const automataRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/automata/$notebookId',
  component: AutomataPage,
});

const automataIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/automata',
  component: () => <Navigate to="/" replace />,
});

const routeTree = rootRoute.addChildren([indexRoute, automataRoute, automataIndexRoute]);

// configuracion del enrutador tipado con tanstack router
export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
