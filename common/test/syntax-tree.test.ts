import { describe, expect, it } from 'vitest';
import { buildSyntaxTree } from '../src/parser/syntax-tree.js';

describe('SyntaxTree (Árbol Sintáctico para Construcción Directa)', () => {
  it('calcula correctamente nullable, firstpos, lastpos y followpos para (a|b)*a según theory.pdf', () => {
    const analysis = buildSyntaxTree('(a|b)*a');

    expect(analysis.endMarkerPosition).toBe(4);
    expect(analysis.followposTable[1].symbol).toBe('a');
    expect(analysis.followposTable[2].symbol).toBe('b');
    expect(analysis.followposTable[3].symbol).toBe('a');
    expect(analysis.followposTable[4].symbol).toBe('#');

    expect(analysis.followposTable[1].followpos).toEqual([1, 2, 3]);
    expect(analysis.followposTable[2].followpos).toEqual([1, 2, 3]);
    expect(analysis.followposTable[3].followpos).toEqual([4]);
    expect(analysis.followposTable[4].followpos).toEqual([]);

    const rootNode = analysis.syntaxTree[analysis.syntaxTree.length - 1];
    expect(rootNode.nullable).toBe(false);
    expect(rootNode.firstpos).toEqual([1, 2, 3]);
    expect(rootNode.lastpos).toEqual([4]);
  });

  it('maneja subexpresiones con épsilon en el árbol sintáctico', () => {
    const analysis = buildSyntaxTree('a|ε');
    expect(analysis.endMarkerPosition).toBe(2);
    expect(analysis.followposTable[1].followpos).toEqual([2]);

    const rootNode = analysis.syntaxTree[analysis.syntaxTree.length - 1];
    expect(rootNode.firstpos).toEqual([1, 2]);
  });
});
