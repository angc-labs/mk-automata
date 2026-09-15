import { DEFAULT_EPSILON } from '../../core/constants.js';
import type { StateId, SymbolChar } from '../../core/types.js';
import type { TransitionDto } from '../../core/dtos.js';

// calcula la cerradura epsilon de un estado individual
export function epsilonClosure(
  state: StateId,
  transitions: readonly TransitionDto[],
  epsilonSymbol: SymbolChar = DEFAULT_EPSILON
): Set<StateId> {
  return epsilonClosureSet([state], transitions, epsilonSymbol);
}

// calcula la cerradura epsilon de un conjunto de estados
export function epsilonClosureSet(
  states: Iterable<StateId>,
  transitions: readonly TransitionDto[],
  epsilonSymbol: SymbolChar = DEFAULT_EPSILON
): Set<StateId> {
  const closure = new Set<StateId>(states);
  const stack: StateId[] = Array.from(states);

  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const transition of transitions) {
      if (transition.from === current && transition.symbol === epsilonSymbol) {
        if (!closure.has(transition.to)) {
          closure.add(transition.to);
          stack.push(transition.to);
        }
      }
    }
  }

  return closure;
}
