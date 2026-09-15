import { describe, expect, it } from 'vitest';
import { insertExplicitConcat } from '../src/parser/explicit-concat.js';

describe('insertExplicitConcat', () => {
  it('inserta operador de concatenación entre símbolos literales contiguos', () => {
    expect(insertExplicitConcat('ab')).toBe('a.b');
    expect(insertExplicitConcat('abc')).toBe('a.b.c');
  });

  it('inserta concatenación entre símbolo y paréntesis de apertura', () => {
    expect(insertExplicitConcat('a(b|c)')).toBe('a.(b|c)');
  });

  it('inserta concatenación entre paréntesis de cierre y símbolo', () => {
    expect(insertExplicitConcat('(a|b)c')).toBe('(a|b).c');
  });

  it('inserta concatenación entre paréntesis contiguos', () => {
    expect(insertExplicitConcat('(a)(b)')).toBe('(a).(b)');
  });

  it('inserta concatenación tras operadores unarios postfix (*, +, ?)', () => {
    expect(insertExplicitConcat('a*b')).toBe('a*.b');
    expect(insertExplicitConcat('a+b')).toBe('a+.b');
    expect(insertExplicitConcat('a?b')).toBe('a?.b');
    expect(insertExplicitConcat('(a|b)*abb')).toBe('(a|b)*.a.b.b');
  });

  it('no inserta concatenación redundante si ya existe explícitamente', () => {
    expect(insertExplicitConcat('a.b')).toBe('a.b');
    expect(insertExplicitConcat('(a).b')).toBe('(a).b');
  });

  it('maneja épsilon adecuadamente', () => {
    expect(insertExplicitConcat('aεb')).toBe('a.ε.b');
  });
});
