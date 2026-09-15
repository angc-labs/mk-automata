import { describe, expect, it } from 'vitest';
import { tokenize } from '../src/parser/tokenizer.js';

describe('Tokenizer', () => {
  it('tokeniza literales básicos y operadores simples', () => {
    const tokens = tokenize('(a|b)*');
    expect(tokens.map((t) => t.type)).toEqual([
      'LPAREN',
      'LITERAL',
      'UNION',
      'LITERAL',
      'RPAREN',
      'STAR',
    ]);
    expect(tokens.map((t) => t.value)).toEqual(['(', 'a', '|', 'b', ')', '*']);
  });

  it('reconoce símbolos de épsilon por defecto (ε) y alias (E)', () => {
    const tokens1 = tokenize('a|ε');
    expect(tokens1[2].type).toBe('EPSILON');
    expect(tokens1[2].value).toBe('ε');

    const tokens2 = tokenize('a|E', { allowEpsilonAliases: true });
    expect(tokens2[2].type).toBe('EPSILON');

    const tokens3 = tokenize('a|E', { allowEpsilonAliases: false });
    expect(tokens3[2].type).toBe('LITERAL');
    expect(tokens3[2].value).toBe('E');
  });

  it('soporta caracteres escapados con barra invertida', () => {
    const tokens = tokenize('a\\*b\\|c');
    expect(tokens.map((t) => t.type)).toEqual([
      'LITERAL',
      'LITERAL', // \* tratado como literal '*'
      'LITERAL',
      'LITERAL', // \| tratado como literal '|'
      'LITERAL',
    ]);
    expect(tokens[1].value).toBe('*');
    expect(tokens[3].value).toBe('|');
  });

  it('ignora espacios en blanco no escapados', () => {
    const tokens = tokenize(' ( a | b ) * ');
    expect(tokens.map((t) => t.value)).toEqual(['(', 'a', '|', 'b', ')', '*']);
  });

  it('lanza error si la barra de escape está incompleta al final', () => {
    expect(() => tokenize('abc\\')).toThrowError(/Secuencia de escape incompleta/);
  });
});
