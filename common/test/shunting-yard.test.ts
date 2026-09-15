import { describe, expect, it } from 'vitest';
import { infixToPostfix } from '../src/parser/shunting-yard.js';

describe('infixToPostfix (Shunting-Yard)', () => {
  it('convierte la expresión clásica (a|b)*abb requerida por el docente y la teoría', () => {
    expect(infixToPostfix('(a|b)*abb')).toBe('ab|*a.b.b.');
  });

  it('convierte expresiones binarias simples', () => {
    expect(infixToPostfix('a|b')).toBe('ab|');
    expect(infixToPostfix('ab')).toBe('ab.');
    expect(infixToPostfix('abc')).toBe('ab.c.');
  });

  it('respeta la precedencia de Kleene star sobre concatenación y unión', () => {
    expect(infixToPostfix('a|b*')).toBe('ab*|');
    expect(infixToPostfix('a*b')).toBe('a*b.');
    expect(infixToPostfix('(a|b)*')).toBe('ab|*');
  });

  it('soporta operadores de cerradura positiva (+) y opcional (?)', () => {
    expect(infixToPostfix('a+b')).toBe('a+b.');
    expect(infixToPostfix('a?b')).toBe('a?b.');
    expect(infixToPostfix('(a|b)+')).toBe('ab|+');
    expect(infixToPostfix('(a|b)?')).toBe('ab|?');
  });

  it('soporta símbolo épsilon en la expresión', () => {
    expect(infixToPostfix('a|ε')).toBe('aε|');
    expect(infixToPostfix('a|E', { allowEpsilonAliases: true, epsilonSymbol: 'ε' })).toBe('aε|');
  });

  it('soporta cambio de operador de concatenación', () => {
    expect(infixToPostfix('ab', { concatOperator: '·' })).toBe('ab·');
  });
});
