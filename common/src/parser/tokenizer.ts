import {
  CONCAT_OPERATOR,
  DEFAULT_EPSILON,
  END_MARKER,
  EPSILON_ALIASES,
  KLEENE_STAR,
  LPAREN,
  OPTIONAL_OPERATOR,
  PLUS_OPERATOR,
  RPAREN,
  UNION_OPERATOR,
} from '../core/constants.js';
import type { ParserOptions, Token } from '../core/types.js';

// convierte una expresion regular en un arreglo de tokens
export function tokenize(regex: string, options: ParserOptions = {}): Token[] {
  const epsilonSymbol = options.epsilonSymbol ?? DEFAULT_EPSILON;
  const allowAliases = options.allowEpsilonAliases ?? true;
  const concatOp = options.concatOperator ?? CONCAT_OPERATOR;

  const tokens: Token[] = [];
  const length = regex.length;
  let i = 0;

  while (i < length) {
    const char = regex[i];

    if (
      char === ' ' || 
      char === '\t' || 
      char === '\r' || 
      char === '\n'
    ) {
      i++;
      continue;
    }

    if (char === '\\') {
      if (i + 1 >= length) {
        throw new Error(`Secuencia de escape incompleta al final de la expresión en posición ${i}`);
      }
      const escapedChar = regex[i + 1];
      tokens.push({
        type: 'LITERAL',
        value: escapedChar,
        position: i,
      });
      i += 2;
      continue;
    }

    if (char === epsilonSymbol || (allowAliases && EPSILON_ALIASES.includes(char))) {
      tokens.push({
        type: 'EPSILON',
        value: epsilonSymbol,
        position: i,
      });
      i++;
      continue;
    }

    switch (char) {
      case LPAREN:
        tokens.push({ type: 'LPAREN', value: LPAREN, position: i });
        break;
      case RPAREN:
        tokens.push({ type: 'RPAREN', value: RPAREN, position: i });
        break;
      case UNION_OPERATOR:
        tokens.push({ type: 'UNION', value: UNION_OPERATOR, position: i });
        break;
      case KLEENE_STAR:
        tokens.push({ type: 'STAR', value: KLEENE_STAR, position: i });
        break;
      case PLUS_OPERATOR:
        tokens.push({ type: 'PLUS', value: PLUS_OPERATOR, position: i });
        break;
      case OPTIONAL_OPERATOR:
        tokens.push({ type: 'OPTIONAL', value: OPTIONAL_OPERATOR, position: i });
        break;
      case concatOp:
        tokens.push({ type: 'CONCAT', value: concatOp, position: i });
        break;
      case END_MARKER:
        tokens.push({ type: 'END_MARKER', value: END_MARKER, position: i });
        break;
      default:
        tokens.push({ type: 'LITERAL', value: char, position: i });
        break;
    }

    i++;
  }

  return tokens;
}
