import { describe, expect, it } from 'vitest';
import { buildThompsonNfa } from '../src/automata/nfa/thompson.js';
import { buildDfaFromNfa } from '../src/automata/dfa/subset-construction.js';
import { simulateDfa } from '../src/simulation/dfa-simulator.js';

describe('simulador de afd', () => {
  const nfa = buildThompsonNfa('(a|b)*abb');
  const dfa = buildDfaFromNfa(nfa);

  it('acepta cadenas validas para (a|b)*abb', () => {
    const res1 = simulateDfa(dfa, 'abb');
    expect(res1.accepted).toBe(true);
    expect(res1.executionSteps.length).toBe(4);

    const res2 = simulateDfa(dfa, 'ababb');
    expect(res2.accepted).toBe(true);
  });

  it('rechaza cadenas que no culminan en estado de aceptacion', () => {
    const res1 = simulateDfa(dfa, 'ab');
    expect(res1.accepted).toBe(false);

    const res2 = simulateDfa(dfa, '');
    expect(res2.accepted).toBe(false);
  });

  it('rechaza cadenas con transiciones indefinidas', () => {
    const res = simulateDfa(dfa, 'abc');
    expect(res.accepted).toBe(false);
  });

  it('contiene traza explicativa paso a paso', () => {
    const res = simulateDfa(dfa, 'abb');
    expect(res.executionSteps[0].stepIndex).toBe(0);
    expect(res.executionSteps[0].consumedSymbol).toBeNull();
    expect(res.executionSteps[1].consumedSymbol).toBe('a');
  });
});
