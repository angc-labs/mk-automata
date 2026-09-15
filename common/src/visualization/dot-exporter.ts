import type { DfaDto, NfaDto } from '../core/dtos.js';

// convierte un automata finito a formato graphviz dot
export function toDot(automaton: NfaDto | DfaDto, graphName: string = 'Automaton'): string {
  const lines: string[] = [];
  lines.push(`digraph ${graphName} {`);
  lines.push('  rankdir=LR;');

  if (automaton.acceptStates.length > 0) {
    lines.push(`  node [shape = doublecircle]; ${automaton.acceptStates.join(' ')};`);
  }
  lines.push('  node [shape = circle];');

  lines.push('  __start [style=invis, width=0, height=0];');
  lines.push(`  __start -> ${automaton.initialState};`);

  for (const t of automaton.transitions) {
    const label = t.symbol.replace(/"/g, '\\"');
    lines.push(`  ${t.from} -> ${t.to} [label="${label}"];`);
  }

  lines.push('}');
  return lines.join('\n');
}
