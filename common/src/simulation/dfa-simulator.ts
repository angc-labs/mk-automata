import type { DfaDto, SimulationResultDto, SimulationStepDto } from '../core/dtos.js';
import type { StateId } from '../core/types.js';

// simula la ejecucion de una cadena sobre un automata finito determinista
export function simulateDfa(dfa: DfaDto, input: string): SimulationResultDto {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const acceptSet = new Set<StateId>(dfa.acceptStates);
  const steps: SimulationStepDto[] = [];

  let currentState: StateId | null = dfa.initialState;

  steps.push({
    stepIndex: 0,
    currentStates: [currentState],
    consumedSymbol: null,
    remainingInput: input,
    nextStates: [currentState],
    explanation: `estado inicial: ${currentState}`,
  });

  let fullyConsumed = true;

  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    const remainingInput = input.slice(i + 1);

    if (currentState === null) {
      fullyConsumed = false;
      break;
    }

    const nextState: StateId | undefined = dfa.transitionTable[currentState]?.[symbol];

    if (!nextState) {
      steps.push({
        stepIndex: i + 1,
        currentStates: [currentState],
        consumedSymbol: symbol,
        remainingInput,
        nextStates: [],
        explanation: `sin transicion definida para el simbolo '${symbol}' desde ${currentState}`,
      });
      currentState = null;
      fullyConsumed = false;
      break;
    }

    steps.push({
      stepIndex: i + 1,
      currentStates: [currentState],
      consumedSymbol: symbol,
      remainingInput,
      nextStates: [nextState],
      explanation: `transicion con '${symbol}' de ${currentState} a ${nextState}`,
    });

    currentState = nextState;
  }

  const accepted = fullyConsumed && currentState !== null && acceptSet.has(currentState);
  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    automatonType: 'DFA',
    inputString: input,
    accepted,
    executionSteps: steps,
    finalStates: currentState !== null ? [currentState] : [],
    executionTimeMs: Math.max(0, endTime - startTime),
  };
}
