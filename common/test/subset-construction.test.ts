import { describe, expect, it } from 'vitest';
import { buildThompsonNfa } from '../src/automata/nfa/thompson.js';
import { buildDfaFromNfa } from '../src/automata/dfa/subset-construction.js';

describe('construccion de subconjuntos: afn a afd', () => {
  it('convierte afn de (a|b)*abb a afd determinista', () => {
    const nfa = buildThompsonNfa('(a|b)*abb');
    const dfa = buildDfaFromNfa(nfa);

    expect(dfa.type).toBe('DFA');
    expect(dfa.alphabet.sort()).toEqual(['a', 'b']);
    expect(dfa.initialState).toBe('S0');
    expect(dfa.originSubsets).toBeDefined();
    expect(dfa.originSubsets?.['S0'].length).toBeGreaterThan(0);
    expect(dfa.acceptStates.length).toBeGreaterThan(0);

    for (const state of dfa.states) {
      const transitionsFromState = dfa.transitions.filter((t) => t.from === state);
      const symbols = transitionsFromState.map((t) => t.symbol);
      const uniqueSymbols = new Set(symbols);
      expect(symbols.length).toBe(uniqueSymbols.size);
    }
  });

  it('el estado inicial de a* es de aceptacion en el afd', () => {
    const nfa = buildThompsonNfa('a*');
    const dfa = buildDfaFromNfa(nfa);

    expect(dfa.acceptStates).toContain(dfa.initialState);
  });

  it('construye transiciones deterministas para a|b', () => {
    const nfa = buildThompsonNfa('a|b');
    const dfa = buildDfaFromNfa(nfa);

    expect(dfa.states.length).toBe(3);
    expect(dfa.acceptStates.length).toBe(2);
    expect(dfa.transitionTable['S0']['a']).toBeDefined();
    expect(dfa.transitionTable['S0']['b']).toBeDefined();
  });
});
