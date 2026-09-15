import type { DfaDto } from '../core/dtos.js';

// convierte la tabla de transiciones de un afd a formato de tabla markdown
export function toMarkdownTable(dfa: DfaDto): string {
  const headers = ['Estado', ...dfa.alphabet];
  const headerRow = `| ${headers.join(' | ')} |`;
  const separatorRow = `| ${headers.map(() => '---').join(' | ')} |`;

  const rows: string[] = [headerRow, separatorRow];

  for (const state of dfa.states) {
    let prefix = '';
    if (state === dfa.initialState) prefix += '-> ';
    if (dfa.acceptStates.includes(state)) prefix += '* ';

    const cols = [prefix + state];
    for (const sym of dfa.alphabet) {
      cols.push(dfa.transitionTable[state]?.[sym] ?? '-');
    }
    rows.push(`| ${cols.join(' | ')} |`);
  }

  return rows.join('\n');
}
