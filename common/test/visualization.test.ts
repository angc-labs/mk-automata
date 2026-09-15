import { describe, expect, it } from 'vitest';
import { buildThompsonNfa } from '../src/automata/nfa/thompson.js';
import { buildDfaFromNfa } from '../src/automata/dfa/subset-construction.js';
import { toDot } from '../src/visualization/dot-exporter.js';
import { toMermaid } from '../src/visualization/mermaid-exporter.js';
import { toJsonGraph } from '../src/visualization/json-graph-exporter.js';
import { toMarkdownTable } from '../src/visualization/table-exporter.js';

describe('exportadores visuales de automatas', () => {
  const nfa = buildThompsonNfa('a|b');
  const dfa = buildDfaFromNfa(nfa);

  it('exporta a formato graphviz dot', () => {
    const dotNfa = toDot(nfa, 'AFN');
    expect(dotNfa).toContain('digraph AFN');
    expect(dotNfa).toContain('doublecircle');
    expect(dotNfa).toContain('->');

    const dotDfa = toDot(dfa, 'AFD');
    expect(dotDfa).toContain('digraph AFD');
    expect(dotDfa).toContain(dfa.initialState);
  });

  it('exporta a formato mermaid', () => {
    const mermaidDfa = toMermaid(dfa);
    expect(mermaidDfa).toContain('stateDiagram-v2');
    expect(mermaidDfa).toContain(`[*] --> ${dfa.initialState}`);
  });

  it('exporta a estructura json para grafos interactivos', () => {
    const graphJson = toJsonGraph(dfa);
    expect(graphJson.nodes.length).toBe(dfa.states.length);
    expect(graphJson.edges.length).toBe(dfa.transitions.length);

    const initialNode = graphJson.nodes.find((n) => n.id === dfa.initialState);
    expect(initialNode?.isInitial).toBe(true);
  });

  it('exporta tabla de transiciones en formato markdown', () => {
    const tableMd = toMarkdownTable(dfa);
    expect(tableMd).toContain('| Estado |');
    expect(tableMd).toContain(dfa.initialState);
  });
});
