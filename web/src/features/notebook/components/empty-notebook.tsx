import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlusCircle, Sparkles } from 'lucide-react';

interface EmptyNotebookProps {
  onCreateAutomaton: () => void;
}

// muestra el estado vacio inicial con el boton de creacion de automata
export function EmptyNotebook({ onCreateAutomaton }: EmptyNotebookProps) {
  return (
    <Card className="border-dashed border-2 bg-slate-50/50 dark:bg-slate-900/20 my-8">
      <CardContent className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center shadow-xs">
          <Sparkles className="w-7 h-7" />
        </div>

        <div className="space-y-1.5 max-w-md">
          <h3 className="text-lg font-semibold tracking-tight">Tu cuaderno está vacío</h3>
          <p className="text-sm text-muted-foreground">
            Comienza agregando una nueva celda de experimentación para procesar expresiones regulares y
            visualizar sus autómatas equivalentes.
          </p>
        </div>

        <Button onClick={onCreateAutomaton} size="lg" className="mt-2 shadow-sm">
          <PlusCircle className="mr-2 h-5 w-5" />
          Crear un autómata
        </Button>
      </CardContent>
    </Card>
  );
}
