import type { StateId, SymbolChar } from '../../core/types.js';
import type { TransitionDto } from '../../core/dtos.js';

export interface NfaFragment {
  start: StateId;
  end: StateId;
  transitions: TransitionDto[];
}

// crea un fragmento de afn para un simbolo o transicion directa
export function createSymbolFragment(
  start: StateId,
  end: StateId,
  symbol: SymbolChar
): NfaFragment {
  return {
    start,
    end,
    transitions: [{ from: start, symbol, to: end }],
  };
}

// crea un fragmento de afn para la union de dos fragmentos
export function createUnionFragment(
  first: NfaFragment,
  second: NfaFragment,
  start: StateId,
  end: StateId,
  epsilon: SymbolChar
): NfaFragment {
  return {
    start,
    end,
    transitions: [
      ...first.transitions,
      ...second.transitions,
      { from: start, symbol: epsilon, to: first.start },
      { from: start, symbol: epsilon, to: second.start },
      { from: first.end, symbol: epsilon, to: end },
      { from: second.end, symbol: epsilon, to: end },
    ],
  };
}

// crea un fragmento de afn para la concatenacion de dos fragmentos fusionando estados
export function createConcatFragment(first: NfaFragment, second: NfaFragment): NfaFragment {
  const mergedState = first.end;
  const replacedState = second.start;
  const updatedSecondTransitions = second.transitions.map((t) => ({
    from: t.from === replacedState ? mergedState : t.from,
    symbol: t.symbol,
    to: t.to === replacedState ? mergedState : t.to,
  }));

  return {
    start: first.start,
    end: second.end === replacedState ? mergedState : second.end,
    transitions: [...first.transitions, ...updatedSecondTransitions],
  };
}

// crea un fragmento de afn para la cerradura kleene
export function createStarFragment(
  frag: NfaFragment,
  start: StateId,
  end: StateId,
  epsilon: SymbolChar
): NfaFragment {
  return {
    start,
    end,
    transitions: [
      ...frag.transitions,
      { from: start, symbol: epsilon, to: frag.start },
      { from: start, symbol: epsilon, to: end },
      { from: frag.end, symbol: epsilon, to: frag.start },
      { from: frag.end, symbol: epsilon, to: end },
    ],
  };
}

// crea un fragmento de afn para la cerradura positiva
export function createPlusFragment(
  frag: NfaFragment,
  start: StateId,
  end: StateId,
  epsilon: SymbolChar
): NfaFragment {
  return {
    start,
    end,
    transitions: [
      ...frag.transitions,
      { from: start, symbol: epsilon, to: frag.start },
      { from: frag.end, symbol: epsilon, to: frag.start },
      { from: frag.end, symbol: epsilon, to: end },
    ],
  };
}

// crea un fragmento de afn para el operador opcional
export function createOptionalFragment(
  frag: NfaFragment,
  start: StateId,
  end: StateId,
  epsilon: SymbolChar
): NfaFragment {
  return {
    start,
    end,
    transitions: [
      ...frag.transitions,
      { from: start, symbol: epsilon, to: frag.start },
      { from: start, symbol: epsilon, to: end },
      { from: frag.end, symbol: epsilon, to: end },
    ],
  };
}
