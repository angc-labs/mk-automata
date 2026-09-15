import type { DfaDto, DfaTransitionTable, TransitionDto } from '../../core/dtos.js';
import type { StateId } from '../../core/types.js';
import { computeDistinctionTable, makePairKey } from './table-filling.js';

// agrupa estados indistinguibles en clases de equivalencia
function buildEquivalenceClasses(states: StateId[], distinguishable: Set<string>): StateId[][] {
  const visited = new Set<StateId>();
  const classes: StateId[][] = [];

  for (const s of states) {
    if (visited.has(s)) continue;
    const group: StateId[] = [s];
    visited.add(s);

    for (const other of states) {
      if (visited.has(other)) continue;
      if (!distinguishable.has(makePairKey(s, other))) {
        group.push(other);
        visited.add(other);
      }
    }
    classes.push(group);
  }

  return classes;
}

// minimiza un automata finito determinista usando el algoritmo de hopcroft y tablita
export function minimizeDfa(dfa: DfaDto): DfaDto {
  const { states: reachable, distinguishablePairs } = computeDistinctionTable(dfa);
  const classes = buildEquivalenceClasses(reachable, distinguishablePairs);
  const acceptSet = new Set<StateId>(dfa.acceptStates);

  const initialClassIndex = classes.findIndex((cls) => cls.includes(dfa.initialState));
  if (initialClassIndex > 0) {
    const [initialClass] = classes.splice(initialClassIndex, 1);
    classes.unshift(initialClass);
  }

  const stateToNewId = new Map<StateId, StateId>();
  const newStates: StateId[] = [];
  const originSubsets: Record<StateId, StateId[]> = {};

  classes.forEach((cls, idx) => {
    const newId: StateId = `M${idx}`;
    newStates.push(newId);
    originSubsets[newId] = [...cls].sort();
    for (const s of cls) {
      stateToNewId.set(s, newId);
    }
  });

  const transitionTable: DfaTransitionTable = {};
  const transitions: TransitionDto[] = [];
  const acceptStates: StateId[] = [];

  for (const newId of newStates) {
    transitionTable[newId] = {};
    const representative = originSubsets[newId][0];

    if (originSubsets[newId].some((s) => acceptSet.has(s))) {
      acceptStates.push(newId);
    }

    for (const symbol of dfa.alphabet) {
      const dest = dfa.transitionTable[representative]?.[symbol];
      if (dest && stateToNewId.has(dest)) {
        const newDest = stateToNewId.get(dest)!;
        transitionTable[newId][symbol] = newDest;
        transitions.push({ from: newId, symbol, to: newDest });
      }
    }
  }

  return {
    type: 'DFA',
    states: newStates,
    alphabet: [...dfa.alphabet],
    transitionTable,
    transitions,
    initialState: newStates[0],
    acceptStates,
    originSubsets,
    isMinimized: true,
  };
}
