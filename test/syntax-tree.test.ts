import { describe, expect, it } from 'vitest';
import { buildSyntaxTree } from '../src/parser/syntax-tree.js';

describe('SyntaxTree (Árbol Sintáctico para Construcción Directa)', () => {
  it('calcula correctamente nullable, firstpos, lastpos y followpos para (a|b)*a según theory.pdf', () => {
    // Ejemplo de la cátedra: n = (a|b)*a extendido a ((a|b)*a)#
    const analysis = buildSyntaxTree('(a|b)*a');

    // Posición asignada al marcador de fin '#'
    expect(analysis.endMarkerPosition).toBe(4);

    // Verificación de posiciones asignadas a los símbolos
    expect(analysis.followposTable[1].symbol).toBe('a');
    expect(analysis.followposTable[2].symbol).toBe('b');
    expect(analysis.followposTable[3].symbol).toBe('a');
    expect(analysis.followposTable[4].symbol).toBe('#');

    // followpos(1) = {1, 2, 3}
    expect(analysis.followposTable[1].followpos).toEqual([1, 2, 3]);

    // followpos(2) = {1, 2, 3} (explícitamente verificado en theory.pdf página 791)
    expect(analysis.followposTable[2].followpos).toEqual([1, 2, 3]);

    // followpos(3) = {4} (el símbolo en pos 3 es seguido por # en pos 4)
    expect(analysis.followposTable[3].followpos).toEqual([4]);

    // followpos(4) = [] (marcador terminal)
    expect(analysis.followposTable[4].followpos).toEqual([]);

    // Verificación del nodo raíz en la lista del árbol
    const rootNode = analysis.syntaxTree[analysis.syntaxTree.length - 1];
    expect(rootNode.nullable).toBe(false);
    expect(rootNode.firstpos).toEqual([1, 2, 3]);
    expect(rootNode.lastpos).toEqual([4]);
  });

  it('maneja subexpresiones con épsilon en el árbol sintáctico', () => {
    // a|ε debe tener nullable = true en el nodo or
    const analysis = buildSyntaxTree('a|ε');
    expect(analysis.endMarkerPosition).toBe(2); // 1 para 'a', 2 para '#'

    // followpos(1) debe ser [2] (#)
    expect(analysis.followposTable[1].followpos).toEqual([2]);

    // Raíz de ((a|ε))#
    const rootNode = analysis.syntaxTree[analysis.syntaxTree.length - 1];
    expect(rootNode.firstpos).toEqual([1, 2]); // Porque a|ε es nullable, firstpos incluye al del lado derecho (#)
  });
});
