import * as React from 'react';
import type { SimulationResultDto } from 'mk-automata-lib';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

export interface SimulationPlayerProps {
  simulation: SimulationResultDto | null;
  currentStepIndex: number;
  onStepChange: (index: number) => void;
}

// barra de reproduccion de simulacion con controles minimalistas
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

  const explanationText =
    currentStepIndex === 0
      ? `inicio: ${currentStep?.currentStates.join(', ') ?? 'q0'}`
      : currentStep?.explanation ?? `paso ${currentStepIndex + 1}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1c1f28] bg-[#0c0d12] px-4 py-3 shadow-sm">
      <div className="flex items-center gap-1.5">
        <button
          onClick={handleReset}
          title="Repetir simulación"
          className="h-8 w-8 rounded-md border border-[#232731] bg-[#14161d] text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={handlePrev}
          disabled={currentStepIndex === 0}
          className="h-8 w-8 rounded-md border border-[#232731] bg-[#14161d] text-slate-300 hover:text-white disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          onClick={handleTogglePlay}
          className="h-8 px-3.5 rounded-md bg-white text-black hover:bg-slate-200 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 fill-black" /> Pausa
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-black" /> Correr
            </>
          )}
        </button>

        <button
          onClick={handleNext}
          disabled={currentStepIndex >= totalSteps - 1}
          className="h-8 w-8 rounded-md border border-[#232731] bg-[#14161d] text-slate-300 hover:text-white disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-mono text-slate-400 whitespace-nowrap">Velocidad:</span>
        <input
          type="range"
          min={200}
          max={1900}
          step={100}
          value={2100 - speedMs}
          onChange={(e) => setSpeedMs(2100 - Number(e.target.value))}
          className="w-24 h-1.5 bg-[#232731] rounded-lg appearance-none cursor-pointer accent-amber-500"
        />

        <div className="rounded-md border border-[#232731] bg-[#13151d] px-2.5 py-1 text-xs font-mono text-slate-300 max-w-[240px] truncate">
          {explanationText}
        </div>
      </div>

      <div className="text-xs font-mono text-slate-400 whitespace-nowrap">
        Paso {currentStepIndex + 1}/{totalSteps}
      </div>
    </div>
  );
}
