import { describe, expect, it } from 'vitest';
import type { TransitionDto } from '../src/core/dtos.js';
import { epsilonClosure, epsilonClosureSet } from '../src/automata/operations/epsilon-closure.js';
import { move } from '../src/automata/operations/move.js';

describe('operaciones de automatas: epsilon-closure y move', () => {
  const transitions: TransitionDto[] = [
    { from: '0', symbol: 'ε', to: '1' },
    { from: '0', symbol: 'ε', to: '7' },
    { from: '1', symbol: 'ε', to: '2' },
    { from: '1', symbol: 'ε', to: '4' },
    { from: '2', symbol: 'a', to: '3' },
    { from: '4', symbol: 'b', to: '5' },
    { from: '3', symbol: 'ε', to: '6' },
    { from: '5', symbol: 'ε', to: '6' },
    { from: '6', symbol: 'ε', to: '1' },
    { from: '6', symbol: 'ε', to: '7' },
  ];

  it('calcula la cerradura epsilon de un estado individual', () => {
    const closure0 = epsilonClosure('0', transitions, 'ε');
    expect(Array.from(closure0).sort()).toEqual(['0', '1', '2', '4', '7'].sort());

    const closure2 = epsilonClosure('2', transitions, 'ε');
    expect(Array.from(closure2)).toEqual(['2']);
  });

  it('calcula la cerradura epsilon de un conjunto de estados', () => {
    const closure = epsilonClosureSet(['3'], transitions, 'ε');
    expect(Array.from(closure).sort()).toEqual(['1', '2', '3', '4', '6', '7'].sort());
  });

  it('calcula la operacion move para un simbolo dado', () => {
    const movedA = move(['2', '4'], 'a', transitions);
    expect(Array.from(movedA)).toEqual(['3']);

    const movedB = move(['2', '4'], 'b', transitions);
    expect(Array.from(movedB)).toEqual(['5']);

    const movedC = move(['2', '4'], 'c', transitions);
    expect(Array.from(movedC)).toEqual([]);
  });
});
