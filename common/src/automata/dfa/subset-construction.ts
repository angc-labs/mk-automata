import type { DfaDto, DfaTransitionTable, NfaDto, TransitionDto } from '../../core/dtos.js';
import type { StateId } from '../../core/types.js';
import { epsilonClosureSet } from '../operations/epsilon-closure.js';
import { move } from '../operations/move.js';

// convierte una coleccion de estados en una clave textual unica y ordenada
function serializeSet(states: Iterable<StateId>): string {
  return Array.from(states).sort().join(',');
}

// construye un automata finito determinista a partir de un afn mediante subconjuntos
export function buildDfaFromNfa(nfa: NfaDto): DfaDto {
  const acceptSet = new Set<StateId>(nfa.acceptStates);
  const keyToId = new Map<string, StateId>();
  const originSubsets: Record<StateId, StateId[]> = {};
  const transitionTable: DfaTransitionTable = {};
  const transitions: TransitionDto[] = [];
  const states: StateId[] = [];
  const acceptStates: StateId[] = [];

  const initialSet = epsilonClosureSet([nfa.initialState], nfa.transitions, nfa.epsilonSymbol);
  const initialKey = serializeSet(initialSet);
  const initialId: StateId = 'S0';

  keyToId.set(initialKey, initialId);
  originSubsets[initialId] = Array.from(initialSet).sort();
  states.push(initialId);
  transitionTable[initialId] = {};

  const queue: StateId[] = [initialId];
  let stateCounter = 1;

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentNfaStates = originSubsets[currentId];

    if (currentNfaStates.some((s) => acceptSet.has(s))) {
      acceptStates.push(currentId);
    }

    for (const symbol of nfa.alphabet) {
      const moved = move(currentNfaStates, symbol, nfa.transitions);
      const closure = epsilonClosureSet(moved, nfa.transitions, nfa.epsilonSymbol);

      if (closure.size === 0) {
        continue;
      }

      const key = serializeSet(closure);
      let targetId = keyToId.get(key);

      if (!targetId) {
        targetId = `S${stateCounter++}`;
        keyToId.set(key, targetId);
        originSubsets[targetId] = Array.from(closure).sort();
        states.push(targetId);
        transitionTable[targetId] = {};
        queue.push(targetId);
      }

      transitionTable[currentId][symbol] = targetId;
      transitions.push({ from: currentId, symbol, to: targetId });
    }
  }

  return {
    type: 'DFA',
    states,
    alphabet: [...nfa.alphabet],
    transitionTable,
    transitions,
    initialState: initialId,
    acceptStates,
    originSubsets,
    isMinimized: false,
  };
}
