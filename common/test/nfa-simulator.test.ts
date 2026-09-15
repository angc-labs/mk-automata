import { describe, expect, it } from 'vitest';
import { buildThompsonNfa } from '../src/automata/nfa/thompson.js';
import { simulateNfa } from '../src/simulation/nfa-simulator.js';

describe('simulador de afn', () => {
  const nfa = buildThompsonNfa('(a|b)*abb');

  it('acepta cadenas validas para (a|b)*abb', () => {
    const res1 = simulateNfa(nfa, 'abb');
    expect(res1.accepted).toBe(true);
    expect(res1.executionSteps.length).toBe(4);

    const res2 = simulateNfa(nfa, 'aabb');
    expect(res2.accepted).toBe(true);

    const res3 = simulateNfa(nfa, 'babb');
    expect(res3.accepted).toBe(true);
  });

  it('rechaza cadenas invalidas para (a|b)*abb', () => {
    const res1 = simulateNfa(nfa, 'ab');
    expect(res1.accepted).toBe(false);

    const res2 = simulateNfa(nfa, '');
    expect(res2.accepted).toBe(false);

    const res3 = simulateNfa(nfa, 'abba');
    expect(res3.accepted).toBe(false);
  });

  it('simula correctamente la cadena vacia en a*', () => {
    const starNfa = buildThompsonNfa('a*');
    const res = simulateNfa(starNfa, '');
    expect(res.accepted).toBe(true);
    expect(res.finalStates.length).toBeGreaterThan(0);
  });

  it('contiene traza detallada de ejecucion', () => {
    const res = simulateNfa(nfa, 'abb');
    expect(res.executionSteps[0].stepIndex).toBe(0);
    expect(res.executionSteps[0].consumedSymbol).toBeNull();
    expect(res.executionSteps[1].consumedSymbol).toBe('a');
    expect(res.executionSteps[1].remainingInput).toBe('bb');
  });
});
