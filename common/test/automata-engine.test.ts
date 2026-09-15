import { describe, expect, it } from 'vitest';
import { AutomataEngine } from '../src/facade/automata-engine.js';

describe('fachada automata engine', () => {
  it('compila una expresion regular y genera todos sus artefactos', () => {
    const bundle = AutomataEngine.compile('(a|b)*abb');

    expect(bundle.regex).toBe('(a|b)*abb');
    expect(bundle.postfix).toBeDefined();
    expect(bundle.nfa).toBeDefined();
    expect(bundle.dfaSubset).toBeDefined();
    expect(bundle.dfaMinimized).toBeDefined();
    expect(bundle.dfaDirect).toBeDefined();
    expect(bundle.dot.nfa).toContain('digraph');
    expect(bundle.mermaid.dfa).toContain('stateDiagram');
    expect(bundle.jsonGraph.minDfa.nodes.length).toBeGreaterThan(0);

    const comp = bundle.simulate('abb');
    expect(comp.allAcceptedMatch).toBe(true);
    expect(comp.nfaSimulation.accepted).toBe(true);
  });

  it('permite simular automatas individuales', () => {
    const bundle = AutomataEngine.compile('a*');
    const simNfa = AutomataEngine.simulate(bundle.nfa, 'aaa');
    expect(simNfa.accepted).toBe(true);

    const simDfa = AutomataEngine.simulate(bundle.dfaMinimized, 'aaa');
    expect(simDfa.accepted).toBe(true);
  });

  it('procesa lotes de expresiones regulares a traves de la fachada', () => {
    const results = AutomataEngine.processBatch('a*\nb*');
    expect(results.length).toBe(2);
    expect(results[0].isValidRegex).toBe(true);
  });
});
