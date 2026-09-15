import type { ParserOptions, Token } from '../core/types.js';
import { insertExplicitConcatTokens } from './explicit-concat.js';
import { assertValidRegex } from './regex-validator.js';
import { tokenize } from './tokenizer.js';

// obtiene la precedencia numerica de un operador
function getPrecedence(token: Token): number {
  switch (token.type) {
    case 'STAR':
    case 'PLUS':
    case 'OPTIONAL':
      return 3;
    case 'CONCAT':
      return 2;
    case 'UNION':
      return 1;
    default:
      return 0;
  }
}

// determina si el operador es de asociatividad izquierda
function isLeftAssociative(token: Token): boolean {
  return token.type === 'CONCAT' || token.type === 'UNION';
}

// convierte una expresion regular infija en tokens postfijos
export function infixToPostfixTokens(regex: string, options: ParserOptions = {}): Token[] {
  assertValidRegex(regex, options);

  const rawTokens = tokenize(regex, options);
  const tokens = insertExplicitConcatTokens(rawTokens, options);

  const output: Token[] = [];
  const operatorStack: Token[] = [];

  for (const token of tokens) {
    switch (token.type) {
      case 'LITERAL':
      case 'EPSILON':
      case 'END_MARKER':
        output.push(token);
        break;

      case 'STAR':
      case 'PLUS':
      case 'OPTIONAL':
      case 'CONCAT':
      case 'UNION': {
        const currPrec = getPrecedence(token);
        const leftAssoc = isLeftAssociative(token);

        while (operatorStack.length > 0) {
          const top = operatorStack[operatorStack.length - 1];
          if (top.type === 'LPAREN') {
            break;
          }

          const topPrec = getPrecedence(top);
          if (topPrec > currPrec || (topPrec === currPrec && leftAssoc)) {
            output.push(operatorStack.pop()!);
          } else {
            break;
          }
        }

        operatorStack.push(token);
        break;
      }

      case 'LPAREN':
        operatorStack.push(token);
        break;

      case 'RPAREN': {
        let foundLParen = false;
        while (operatorStack.length > 0) {
          const top = operatorStack.pop()!;
          if (top.type === 'LPAREN') {
            foundLParen = true;
            break;
          }
          output.push(top);
        }

        if (!foundLParen) {
          throw new Error(`Paréntesis de cierre desbalanceado en posición ${token.position}`);
        }
        break;
      }
    }
  }

  while (operatorStack.length > 0) {
    const top = operatorStack.pop()!;
    if (top.type === 'LPAREN' || top.type === 'RPAREN') {
      throw new Error('Paréntesis desbalanceados detectados al finalizar el parseo');
    }
    output.push(top);
  }

  return output;
}

// convierte una expresion regular infija a una cadena en notacion postfija
export function infixToPostfix(regex: string, options: ParserOptions = {}): string {
  const postfixTokens = infixToPostfixTokens(regex, options);
  return postfixTokens.map((t) => t.value).join('');
}
