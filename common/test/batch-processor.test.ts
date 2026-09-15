import { describe, expect, it } from 'vitest';
import { processBatchLines } from '../src/batch/batch-processor.js';

describe('procesamiento por lotes de expresiones regulares', () => {
  it('procesa multiples lineas de expresiones regulares', () => {
    const fileContent = `(a|b)*abb\na*\na|b`;
    const results = processBatchLines(fileContent);

    expect(results.length).toBe(3);
    for (const res of results) {
      expect(res.isValidRegex).toBe(true);
      expect(res.nfa).toBeDefined();
      expect(res.dfaSubset).toBeDefined();
      expect(res.dfaMinimized).toBeDefined();
      expect(res.dfaDirect).toBeDefined();
      expect(res.visualOutputs?.dotNfa).toBeDefined();
    }
  });

  it('maneja lineas con sintaxis invalida sin interrumpir el lote', () => {
    const fileContent = `a*\n(a|b\na|b`;
    const results = processBatchLines(fileContent);

    expect(results.length).toBe(3);
    expect(results[0].isValidRegex).toBe(true);
    expect(results[1].isValidRegex).toBe(false);
    expect(results[1].errorMessage).toBeDefined();
    expect(results[2].isValidRegex).toBe(true);
  });

  it('ignora lineas vacias y espacios en blanco', () => {
    const fileContent = `\n  \na*\n\n`;
    const results = processBatchLines(fileContent);

    expect(results.length).toBe(1);
    expect(results[0].regex).toBe('a*');
  });
});
