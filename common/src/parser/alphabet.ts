import type { ParserOptions, SymbolChar } from '../core/types.js';
import { tokenize } from './tokenizer.js';

// extrae los simbolos unicos del alfabeto de una expresion regular
export function extractAlphabet(
  regex: string,
  options: ParserOptions = {}
): SymbolChar[] {
  const tokens = tokenize(regex, options);
  const alphabetSet = new Set<SymbolChar>();

  for (const token of tokens) {
    if (token.type === 'LITERAL') {
      alphabetSet.add(token.value);
    }
  }

  return Array.from(alphabetSet).sort();
}
