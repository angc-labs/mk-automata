export const DEFAULT_EPSILON = 'ε';
export const EPSILON_ALIASES: readonly string[] = ['ε', 'E', 'ϵ'];
export const CONCAT_OPERATOR = '.';
export const END_MARKER = '#';
export const UNION_OPERATOR = '|';
export const KLEENE_STAR = '*';

export const PLUS_OPERATOR = '+'; // cerradura positiva
export const OPTIONAL_OPERATOR = '?'; // operador opcional
export const LPAREN = '(';
export const RPAREN = ')';
export const UNARY_POSTFIX_OPERATORS = new Set([KLEENE_STAR, PLUS_OPERATOR, OPTIONAL_OPERATOR]);
export const BINARY_OPERATORS = new Set([UNION_OPERATOR, CONCAT_OPERATOR]);
export const ALL_OPERATORS = new Set([
  UNION_OPERATOR,
  CONCAT_OPERATOR,
  KLEENE_STAR,
  PLUS_OPERATOR,
  OPTIONAL_OPERATOR,
  LPAREN,
  RPAREN,
]);
