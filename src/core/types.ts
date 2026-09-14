export type StateId = string;
export type SymbolChar = string;
export type AutomatonType = 'NFA' | 'DFA';
export type TokenType =
  | 'LITERAL'
  | 'EPSILON'
  | 'UNION'
  | 'CONCAT'
  | 'STAR'
  | 'PLUS'
  | 'OPTIONAL'
  | 'LPAREN'
  | 'RPAREN'
  | 'END_MARKER';

export interface Token {
  readonly type: TokenType;
  readonly value: string;
  readonly position: number;
}

export interface ParserOptions {
  epsilonSymbol?: string;
  allowEpsilonAliases?: boolean; // aceptar 'E' como sinónimo de ε? 
  concatOperator?: string; // operador a usar para la concatenación (default: '.')
}
