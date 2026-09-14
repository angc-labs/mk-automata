import { describe, expect, it } from 'vitest';
import { extractAlphabet } from '../src/parser/alphabet.js';

describe('extractAlphabet', () => {
  it('extrae símbolos únicos en orden alfabético', () => {
    const alphabet = extractAlphabet('(b|a)*a(b|c)');
    expect(alphabet).toEqual(['a', 'b', 'c']);
  });

  it('no incluye épsilon en el alfabeto formal', () => {
    const alphabet = extractAlphabet('(a|ε)*b');
    expect(alphabet).toEqual(['a', 'b']);
  });

  it('soporta caracteres numéricos y especiales escapados', () => {
    const alphabet = extractAlphabet('(0|1)*0\\+1');
    expect(alphabet).toEqual(['+', '0', '1']);
  });

  it('ignora delimitador de fin de cadena (#)', () => {
    const alphabet = extractAlphabet('((a|b)*a)#');
    expect(alphabet).toEqual(['a', 'b']);
  });
});
