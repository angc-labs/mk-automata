import type { ParserOptions, Token } from '../core/types.js';
import { tokenize } from './tokenizer.js';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// valida la sintaxis de una regex
export function validateRegex(regex: string, options: ParserOptions = {}): ValidationResult {
  let tokens: Token[];
  try {
    tokens = tokenize(regex, options);
  } catch (err: unknown) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : 'Error durante el análisis léxico.',
    };
  }

  if (tokens.length === 0) {
    return { isValid: false, error: 'La expresión regular no puede estar vacía.' };
  }

  let parenBalance = 0;

  for (let i = 0; i < tokens.length; i++) {
    const current = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : null;
    const next = i + 1 < tokens.length ? tokens[i + 1] : null;

    // Verificación de paréntesis
    if (current.type === 'LPAREN') {
      parenBalance++;
      if (next && next.type === 'RPAREN') {
        return {
          isValid: false,
          error: `Paréntesis vacíos '()' en posición ${current.position}.`,
        };
      }
    } else if (current.type === 'RPAREN') {
      parenBalance--;
      if (parenBalance < 0) {
        return {
          isValid: false,
          error: `Paréntesis de cierre sin apertura en posición ${current.position}.`,
        };
      }
    }

    // operadores unarios postfix (*, +, ?)
    if (current.type === 'STAR' || current.type === 'PLUS' || current.type === 'OPTIONAL') {
      if (!prev) {
        return {
          isValid: false,
          error: `Operador unario '${current.value}' no puede iniciar una expresión (posición ${current.position}).`,
        };
      }
      if (prev.type === 'LPAREN' || prev.type === 'UNION' || prev.type === 'CONCAT') {
        return {
          isValid: false,
          error: `Operador unario '${current.value}' no tiene operando precedente (posición ${current.position}).`,
        };
      }
    }

    // operador de unión (|) y concatenación (.)
    if (current.type === 'UNION' || current.type === 'CONCAT') {
      if (!prev || prev.type === 'LPAREN' || prev.type === 'UNION' || prev.type === 'CONCAT') {
        return {
          isValid: false,
          error: `Operador binario '${current.value}' sin operando izquierdo en posición ${current.position}.`,
        };
      }
      if (!next || next.type === 'RPAREN' || next.type === 'UNION' || next.type === 'CONCAT') {
        return {
          isValid: false,
          error: `Operador binario '${current.value}' sin operando derecho en posición ${current.position}.`,
        };
      }
    }
  }

  if (parenBalance !== 0) {
    return {
      isValid: false,
      error: `Paréntesis desbalanceados: hay ${parenBalance} paréntesis abierto(s) sin cerrar.`,
    };
  }

  return { isValid: true };
}

// validar regex
export function assertValidRegex(regex: string, options: ParserOptions = {}): void {
  const result = validateRegex(regex, options);
  if (!result.isValid) {
    throw new Error(`Sintaxis inválida en expresión regular '${regex}': ${result.error}`);
  }
}
