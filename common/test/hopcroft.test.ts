import { describe, expect, it } from 'vitest';
import { buildThompsonNfa } from '../src/automata/nfa/thompson.js';
import { buildDfaFromNfa } from '../src/automata/dfa/subset-construction.js';
import { minimizeDfa } from '../src/automata/dfa/hopcroft.js';
import { computeDistinctionTable } from '../src/automata/dfa/table-filling.js';
import { simulateDfa } from '../src/simulation/dfa-simulator.js';

describe('minimizacion de hopcroft y tabla de distincion', () => {
  const nfa = buildThompsonNfa('(a|b)*abb');
  const dfa = buildDfaFromNfa(nfa);

  it('calcula la tabla de distincion de estados', () => {
    const table = computeDistinctionTable(dfa);
    expect(table.states.length).toBe(dfa.states.length);
    expect(table.distinguishablePairs.size).toBeGreaterThan(0);

    for (const accept of dfa.acceptStates) {
      for (const nonAccept of dfa.states.filter((s) => !dfa.acceptStates.includes(s))) {
        const pairKey = [accept, nonAccept].sort().join(',');
        expect(table.distinguishablePairs.has(pairKey)).toBe(true);
      }
    }
  });

  it('minimiza el afd preservando el lenguaje reconocido', () => {
    const minDfa = minimizeDfa(dfa);

    expect(minDfa.type).toBe('DFA');
    expect(minDfa.isMinimized).toBe(true);
    expect(minDfa.states.length).toBeLessThanOrEqual(dfa.states.length);
    expect(minDfa.acceptStates.length).toBeGreaterThan(0);

    expect(simulateDfa(minDfa, 'abb').accepted).toBe(true);
    expect(simulateDfa(minDfa, 'ababb').accepted).toBe(true);
    expect(simulateDfa(minDfa, 'babb').accepted).toBe(true);
    expect(simulateDfa(minDfa, 'ab').accepted).toBe(false);
    expect(simulateDfa(minDfa, '').accepted).toBe(false);
  });

  it('minimiza un automata que ya es minimo manteniendo su estructura', () => {
    const minDfa = minimizeDfa(dfa);
    const minDfa2 = minimizeDfa(minDfa);
    expect(minDfa2.states.length).toBe(minDfa.states.length);
  });
});
