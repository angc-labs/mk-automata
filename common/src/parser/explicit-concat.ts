import { CONCAT_OPERATOR } from '../core/constants.js';
import type { ParserOptions, Token, TokenType } from '../core/types.js';
import { tokenize } from './tokenizer.js';

const CONCAT_PRECEDING_TYPES: ReadonlySet<TokenType> = new Set([
  'LITERAL',
  'EPSILON',
  'END_MARKER',
  'RPAREN',
  'STAR',
  'PLUS',
  'OPTIONAL',
]);

const CONCAT_FOLLOWING_TYPES: ReadonlySet<TokenType> = new Set([
  'LITERAL',
  'EPSILON',
  'END_MARKER',
  'LPAREN',
]);

// inserta tokens de concatenacion en una lista de tokens
export function insertExplicitConcatTokens(tokens: Token[], options: ParserOptions = {}): Token[] {
  const concatOp = options.concatOperator ?? CONCAT_OPERATOR;
  const result: Token[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const current = tokens[i];
    result.push(current);

    if (i + 1 < tokens.length) {
      const next = tokens[i + 1];
      if (CONCAT_PRECEDING_TYPES.has(current.type) && CONCAT_FOLLOWING_TYPES.has(next.type)) {
        result.push({
          type: 'CONCAT',
          value: concatOp,
          position: current.position,
        });
      }
    }
  }

  return result;
}

// inserta operadores de concatenacion explicitos en una expresion regular
export function insertExplicitConcat(regex: string, options: ParserOptions = {}): string {
  const tokens = tokenize(regex, options);
  const withConcat = insertExplicitConcatTokens(tokens, options);
  return withConcat.map((t) => t.value).join('');
}
