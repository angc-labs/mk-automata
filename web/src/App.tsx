import { NotebookView } from '@/features/notebook';

// componente raiz de la aplicacion
export default function App() {
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
      <NotebookView />
    </div>
  );
}
