import { describe, expect, it } from 'vitest';
import { buildThompsonNfa } from '../src/automata/nfa/thompson.js';

describe('construccion de thompson para afn', () => {
  it('construye afn para un simbolo literal', () => {
    const nfa = buildThompsonNfa('a');
    expect(nfa.type).toBe('NFA');
    expect(nfa.states.length).toBe(2);
    expect(nfa.alphabet).toEqual(['a']);
    expect(nfa.acceptStates.length).toBe(1);
    expect(nfa.transitions.length).toBe(1);
    expect(nfa.transitions[0].symbol).toBe('a');
  });

  it('construye afn para union a|b', () => {
    const nfa = buildThompsonNfa('a|b');
    expect(nfa.alphabet.sort()).toEqual(['a', 'b']);
    expect(nfa.acceptStates.length).toBe(1);
    expect(nfa.states.length).toBe(6);
  });

  it('construye afn para concatenacion ab', () => {
    const nfa = buildThompsonNfa('ab');
    expect(nfa.alphabet.sort()).toEqual(['a', 'b']);
    expect(nfa.states.length).toBe(3);
    expect(nfa.acceptStates.length).toBe(1);
  });

  it('construye afn para cerradura kleene a*', () => {
    const nfa = buildThompsonNfa('a*');
    expect(nfa.states.length).toBe(4);
    expect(nfa.acceptStates.length).toBe(1);
  });

  it('construye afn para expresion compleja (a|b)*abb', () => {
    const nfa = buildThompsonNfa('(a|b)*abb');
    expect(nfa.alphabet.sort()).toEqual(['a', 'b']);
    expect(nfa.acceptStates.length).toBe(1);
    expect(nfa.initialState).toBeDefined();
    expect(nfa.states.length).toBeGreaterThan(5);
  });

  it('soporta cerradura positiva a+ y opcional a?', () => {
    const nfaPlus = buildThompsonNfa('a+');
    expect(nfaPlus.acceptStates.length).toBe(1);

    const nfaOpt = buildThompsonNfa('a?');
    expect(nfaOpt.acceptStates.length).toBe(1);
  });
});
