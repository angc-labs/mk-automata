import type { NfaDto, SimulationResultDto, SimulationStepDto } from '../core/dtos.js';
import type { StateId } from '../core/types.js';
import { epsilonClosureSet } from '../automata/operations/epsilon-closure.js';
import { move } from '../automata/operations/move.js';

// simula la ejecucion de una cadena sobre un automata finito no determinista
export function simulateNfa(nfa: NfaDto, input: string): SimulationResultDto {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const acceptSet = new Set<StateId>(nfa.acceptStates);
  const steps: SimulationStepDto[] = [];

  let currentSet = epsilonClosureSet([nfa.initialState], nfa.transitions, nfa.epsilonSymbol);
  let currentStates = Array.from(currentSet).sort();

  steps.push({
    stepIndex: 0,
    currentStates,
    consumedSymbol: null,
    remainingInput: input,
    nextStates: currentStates,
    explanation: `estado inicial tras cerradura epsilon: {${currentStates.join(', ')}}`,
  });

  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    const moved = move(currentSet, symbol, nfa.transitions);
    currentSet = epsilonClosureSet(moved, nfa.transitions, nfa.epsilonSymbol);
    const nextStates = Array.from(currentSet).sort();
    const remainingInput = input.slice(i + 1);

    steps.push({
      stepIndex: i + 1,
      currentStates,
      consumedSymbol: symbol,
      remainingInput,
      nextStates,
      explanation: `simbolo '${symbol}' transiciona a: {${nextStates.join(', ')}}`,
    });

    currentStates = nextStates;
  }

  const accepted = currentStates.some((s) => acceptSet.has(s));
  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    automatonType: 'NFA',
    inputString: input,
    accepted,
    executionSteps: steps,
    finalStates: currentStates,
    executionTimeMs: Math.max(0, endTime - startTime),
  };
}
