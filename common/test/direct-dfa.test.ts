import { describe, expect, it } from 'vitest';
import { buildDirectDfa } from '../src/automata/dfa/direct-dfa.js';
import { simulateDfa } from '../src/simulation/dfa-simulator.js';

describe('construccion directa de afd con followpos', () => {
  it('construye afd directo para (a|b)*abb', () => {
    const dfa = buildDirectDfa('(a|b)*abb');

    expect(dfa.type).toBe('DFA');
    expect(dfa.alphabet.sort()).toEqual(['a', 'b']);
    expect(dfa.initialState).toBeDefined();
    expect(dfa.acceptStates.length).toBeGreaterThan(0);
    expect(dfa.directPositions).toBeDefined();

    expect(simulateDfa(dfa, 'abb').accepted).toBe(true);
    expect(simulateDfa(dfa, 'aabb').accepted).toBe(true);
    expect(simulateDfa(dfa, 'ababb').accepted).toBe(true);
    expect(simulateDfa(dfa, 'babb').accepted).toBe(true);
    expect(simulateDfa(dfa, 'ab').accepted).toBe(false);
    expect(simulateDfa(dfa, '').accepted).toBe(false);
  });

  it('el estado inicial de a* es de aceptacion en afd directo', () => {
    const dfa = buildDirectDfa('a*');
    expect(dfa.acceptStates).toContain(dfa.initialState);
    expect(simulateDfa(dfa, '').accepted).toBe(true);
    expect(simulateDfa(dfa, 'aaa').accepted).toBe(true);
  });

  it('construye afd directo para a|b', () => {
    const dfa = buildDirectDfa('a|b');
    expect(dfa.acceptStates.length).toBeGreaterThan(0);
    expect(simulateDfa(dfa, 'a').accepted).toBe(true);
    expect(simulateDfa(dfa, 'b').accepted).toBe(true);
    expect(simulateDfa(dfa, 'c').accepted).toBe(false);
  });
});
