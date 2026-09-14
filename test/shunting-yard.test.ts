import { describe, expect, it } from 'vitest';
import { infixToPostfix } from '../src/parser/shunting-yard.js';

describe('infixToPostfix (Shunting-Yard)', () => {
  it('convierte la expresión clásica (a|b)*abb requerida por el docente y la teoría', () => {
    // (a|b)*abb -> explicit concat: (a|b)*.a.b.b -> postfix: ab|*a.b.b.
    expect(infixToPostfix('(a|b)*abb')).toBe('ab|*a.b.b.');
  });

  it('convierte expresiones binarias simples', () => {
    expect(infixToPostfix('a|b')).toBe('ab|');
    expect(infixToPostfix('ab')).toBe('ab.');
    expect(infixToPostfix('abc')).toBe('ab.c.');
  });

  it('respeta la precedencia de Kleene star sobre concatenación y unión', () => {
    // a|b* -> a | (b*) -> ab*|
    expect(infixToPostfix('a|b*')).toBe('ab*|');

    // a*b -> (a*) . b -> a*b.
    expect(infixToPostfix('a*b')).toBe('a*b.');

    // (a|b)* -> ab|*
    expect(infixToPostfix('(a|b)*')).toBe('ab|*');
  });

  it('soporta operadores de cerradura positiva (+) y opcional (?)', () => {
    expect(infixToPostfix('a+b')).toBe('a+b.');
    expect(infixToPostfix('a?b')).toBe('a?b.');
    expect(infixToPostfix('(a|b)+')).toBe('ab|+');
  });

  it('maneja épsilon (ε) en la conversión', () => {
    expect(infixToPostfix('a|ε')).toBe('aε|');
    expect(infixToPostfix('b*(abb*)(a|ε)')).toBe('b*ab.b*..aε|.');
  });

  it('soporta opciones personalizadas de épsilon y concatenación', () => {
    expect(
      infixToPostfix('a|E', { epsilonSymbol: 'ε', allowEpsilonAliases: true })
    ).toBe('aε|');

    expect(
      infixToPostfix('ab', { concatOperator: '&' })
    ).toBe('ab&');
  });
});
