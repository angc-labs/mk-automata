import type { StateId, SymbolChar } from '../../core/types.js';
import type { TransitionDto } from '../../core/dtos.js';

// calcula el conjunto de estados alcanzables consumiendo un simbolo
export function move(
  states: Iterable<StateId>,
  symbol: SymbolChar,
  transitions: readonly TransitionDto[]
): Set<StateId> {
  const result = new Set<StateId>();
  const stateSet = new Set(states);

  for (const transition of transitions) {
    if (transition.symbol === symbol && stateSet.has(transition.from)) {
      result.add(transition.to);
    }
  }

  return result;
}
