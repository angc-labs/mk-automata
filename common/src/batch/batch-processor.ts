import type { BatchLineResultDto } from '../core/dtos.js';
import type { ParserOptions } from '../core/types.js';
import { buildDirectDfa } from '../automata/dfa/direct-dfa.js';
import { minimizeDfa } from '../automata/dfa/hopcroft.js';
import { buildDfaFromNfa } from '../automata/dfa/subset-construction.js';
import { buildThompsonNfa } from '../automata/nfa/thompson.js';
import { infixToPostfix } from '../parser/shunting-yard.js';
import { toDot } from '../visualization/dot-exporter.js';
import { toMermaid } from '../visualization/mermaid-exporter.js';

// procesa un contenido de texto con una expresion regular por linea
export function processBatchLines(
  fileContent: string,
  options: ParserOptions = {}
): BatchLineResultDto[] {
  const lines = fileContent.split(/\r?\n/);
  const results: BatchLineResultDto[] = [];

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) return;

    const lineNumber = idx + 1;

    try {
      const postfix = infixToPostfix(trimmed, options);
      const nfa = buildThompsonNfa(trimmed, options);
      const dfaSubset = buildDfaFromNfa(nfa);
      const dfaMinimized = minimizeDfa(dfaSubset);
      const dfaDirect = buildDirectDfa(trimmed, options);

      results.push({
        lineNumber,
        rawLine,
        regex: trimmed,
        isValidRegex: true,
        postfix,
        nfa,
        dfaSubset,
        dfaMinimized,
        dfaDirect,
        visualOutputs: {
          dotNfa: toDot(nfa, `AFN_linea_${lineNumber}`),
          dotDfa: toDot(dfaSubset, `AFD_linea_${lineNumber}`),
          dotMinDfa: toDot(dfaMinimized, `MinAFD_linea_${lineNumber}`),
          mermaidNfa: toMermaid(nfa),
          mermaidDfa: toMermaid(dfaSubset),
        },
      });
    } catch (error) {
      results.push({
        lineNumber,
        rawLine,
        regex: trimmed,
        isValidRegex: false,
        errorMessage: error instanceof Error ? error.message : String(error),
      });
    }
  });

  return results;
}
