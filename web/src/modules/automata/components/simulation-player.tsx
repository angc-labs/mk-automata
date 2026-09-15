import * as React from 'react';
import type { SimulationResultDto } from 'mk-automata-lib';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

export interface SimulationPlayerProps {
  simulation: SimulationResultDto | null;
  currentStepIndex: number;
  onStepChange: (index: number) => void;
}

// barra de reproduccion y control de simulación paso a paso
export function SimulationPlayer({
  simulation,
  currentStepIndex,
  onStepChange,
}: SimulationPlayerProps) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [speedMs, setSpeedMs] = React.useState(800);

  const totalSteps = simulation?.executionSteps.length ?? 0;
  const currentStep = simulation?.executionSteps[currentStepIndex];

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    if (isPlaying && totalSteps > 0) {
      if (currentStepIndex < totalSteps - 1) {
        timer = setTimeout(() => {
          onStepChange(currentStepIndex + 1);
        }, speedMs);
      } else {
        setIsPlaying(false);
      }
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isPlaying, currentStepIndex, totalSteps, speedMs, onStepChange]);

  if (!simulation) {
    return null;
  }

  const handleReset = () => {
    setIsPlaying(false);
    onStepChange(0);
  };

  const handleTogglePlay = () => {
    if (currentStepIndex >= totalSteps - 1) {
      onStepChange(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    if (currentStepIndex > 0) {
      onStepChange(currentStepIndex - 1);
    }
  };

  const handleNext = () => {
    setIsPlaying(false);
    if (currentStepIndex < totalSteps - 1) {
      onStepChange(currentStepIndex + 1);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon" onClick={handleReset} title="Repetir simulación">
            <RotateCcw className="h-4 w-4" />
          </Button>

          <Button variant="outline" size="icon" onClick={handlePrev} disabled={currentStepIndex === 0}>
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant={isPlaying ? 'secondary' : 'default'}
            size="sm"
            onClick={handleTogglePlay}
            className="w-20"
          >
            {isPlaying ? (
              <>
                <Pause className="mr-1 h-3.5 w-3.5" /> Pausa
              </>
            ) : (
              <>
                <Play className="mr-1 h-3.5 w-3.5" /> Correr
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={currentStepIndex >= totalSteps - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            Paso {currentStepIndex + 1} de {totalSteps}
          </span>

          <Badge variant={simulation.accepted ? 'success' : 'destructive'}>
            {simulation.accepted ? 'Cadena Aceptada' : 'Cadena Rechazada'}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground whitespace-nowrap">Velocidad:</span>
        <Slider
          value={2100 - speedMs}
          onValueChange={(val) => setSpeedMs(2100 - val)}
          min={200}
          max={1900}
          step={100}
          className="w-32"
        />
        {currentStep?.explanation && (
          <p className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
            {currentStep.explanation}
          </p>
        )}
      </div>
    </div>
  );
}
