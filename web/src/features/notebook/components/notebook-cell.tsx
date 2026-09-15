import * as React from 'react';
import { AutomataEngine, type AutomataBundle } from 'mk-automata-lib';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AutomataViewer, SimulationPlayer } from '@/modules/automata';
import { Copy, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import type { AutomatonViewType, NotebookCellData } from '../types';

interface NotebookCellProps {
  cell: NotebookCellData;
  index: number;
  onUpdate: (patch: Partial<NotebookCellData>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

// representa una celda interactiva tipo jupyter para una expresion regular
export function NotebookCell({
  cell,
  index,
  onUpdate,
  onDuplicate,
  onDelete,
}: NotebookCellProps) {
  const [stepIndex, setStepIndex] = React.useState(0);

  const compilation = React.useMemo<{ bundle: AutomataBundle | null; error: string | null }>(() => {
    try {
      if (!cell.regex.trim()) return { bundle: null, error: null };
      const bundle = AutomataEngine.compile(cell.regex);
      return { bundle, error: null };
    } catch (err) {
      return { bundle: null, error: err instanceof Error ? err.message : String(err) };
    }
  }, [cell.regex]);

  const simulation = React.useMemo(() => {
    if (!compilation.bundle) return null;
    try {
      const automaton =
        cell.selectedTab === 'nfa'
          ? compilation.bundle.nfa
          : cell.selectedTab === 'dfa'
          ? compilation.bundle.dfaSubset
          : cell.selectedTab === 'directDfa'
          ? compilation.bundle.dfaDirect
          : compilation.bundle.dfaMinimized;

      return AutomataEngine.simulate(automaton, cell.inputString);
    } catch {
      return null;
    }
  }, [compilation.bundle, cell.selectedTab, cell.inputString]);

  const comparison = React.useMemo(() => {
    if (!compilation.bundle) return null;
    try {
      return compilation.bundle.simulate(cell.inputString);
    } catch {
      return null;
    }
  }, [compilation.bundle, cell.inputString]);

  React.useEffect(() => {
    setStepIndex(0);
  }, [cell.regex, cell.inputString, cell.selectedTab]);

  const activeGraph = React.useMemo(() => {
    if (!compilation.bundle) return null;
    switch (cell.selectedTab) {
      case 'nfa':
        return compilation.bundle.jsonGraph.nfa;
      case 'dfa':
        return compilation.bundle.jsonGraph.dfa;
      case 'directDfa':
        return compilation.bundle.jsonGraph.directDfa;
      case 'minDfa':
      default:
        return compilation.bundle.jsonGraph.minDfa;
    }
  }, [compilation.bundle, cell.selectedTab]);

  const activeStates = React.useMemo(() => {
    if (!simulation) return [];
    const step = simulation.executionSteps[stepIndex];
    return step ? step.currentStates : [];
  }, [simulation, stepIndex]);

  return (
    <Card className="shadow-xs transition-shadow hover:shadow-sm border-slate-200 dark:border-slate-800">
      <CardHeader className="py-3 px-4 border-b bg-muted/30 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-primary px-1.5 py-0.5 rounded-sm bg-primary/10">
            [{index + 1}]
          </span>
          <span className="text-xs font-medium text-muted-foreground">Celda de autómata</span>

          {comparison && (
            <Badge variant={comparison.allAcceptedMatch ? 'success' : 'destructive'} className="text-[11px]">
              {comparison.allAcceptedMatch ? (
                <>
                  <CheckCircle2 className="w-3 h-3 mr-1 inline" /> Todas las variantes coinciden
                </>
              ) : (
                <>
                  <AlertCircle className="w-3 h-3 mr-1 inline" /> Discrepancia detectada
                </>
              )}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onDuplicate} title="Duplicar celda" className="h-7 w-7">
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            title="Eliminar celda"
            className="h-7 w-7 text-muted-foreground hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Expresión Regular (r):</label>
            <Input
              value={cell.regex}
              onChange={(e) => onUpdate({ regex: e.target.value })}
              placeholder="ej: (a|b)*abb"
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Cadena a evaluar (w):</label>
            <Input
              value={cell.inputString}
              onChange={(e) => onUpdate({ inputString: e.target.value })}
              placeholder="ej: ababb"
              className="font-mono text-sm"
            />
          </div>
        </div>

        {compilation.error && (
          <div className="p-2.5 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs">
            {compilation.error}
          </div>
        )}

        {compilation.bundle && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Tabs
                value={cell.selectedTab}
                onValueChange={(val) => onUpdate({ selectedTab: val as AutomatonViewType })}
              >
                <TabsList>
                  <TabsTrigger value="minDfa">AFD Mínimo (Hopcroft)</TabsTrigger>
                  <TabsTrigger value="dfa">AFD Subconjuntos</TabsTrigger>
                  <TabsTrigger value="directDfa">AFD Directo</TabsTrigger>
                  <TabsTrigger value="nfa">AFN Thompson</TabsTrigger>
                </TabsList>
              </Tabs>

              <span className="text-xs font-mono text-muted-foreground">
                Postfix: <span className="text-foreground font-semibold">{compilation.bundle.postfix}</span>
              </span>
            </div>

            {activeGraph && (
              <AutomataViewer graph={activeGraph} activeStateIds={activeStates} className="w-full h-80" />
            )}

            <SimulationPlayer
              simulation={simulation}
              currentStepIndex={stepIndex}
              onStepChange={setStepIndex}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
