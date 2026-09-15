import type { DfaDto, NfaDto } from '../core/dtos.js';

// convierte un automata finito a diagrama mermaid en sintaxis state diagram
export function toMermaid(automaton: NfaDto | DfaDto): string {
  const lines: string[] = ['stateDiagram-v2'];
  lines.push(`    [*] --> ${automaton.initialState}`);

  for (const t of automaton.transitions) {
    const symbolText = t.symbol.replace(/:/g, '\\:');
    lines.push(`    ${t.from} --> ${t.to}: ${symbolText}`);
  }

  for (const acc of automaton.acceptStates) {
    lines.push(`    ${acc} --> [*]`);
  }

  return lines.join('\n');
}
