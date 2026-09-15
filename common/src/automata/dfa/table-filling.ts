import type { DfaDto } from '../../core/dtos.js';
import type { StateId } from '../../core/types.js';

export interface DistinctionTableResult {
  states: StateId[];
  distinguishablePairs: Set<string>;
}

// genera una clave canonica para una pareja de estados no ordenada
export function makePairKey(p: StateId, q: StateId): string {
  return p < q ? `${p},${q}` : `${q},${p}`;
}

// obtiene los estados alcanzables desde el estado inicial
function getReachableStates(dfa: DfaDto): StateId[] {
  const reachable = new Set<StateId>([dfa.initialState]);
  const queue: StateId[] = [dfa.initialState];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const row = dfa.transitionTable[curr] || {};
    for (const symbol of Object.keys(row)) {
      const dest = row[symbol];
      if (dest && !reachable.has(dest)) {
        reachable.add(dest);
        queue.push(dest);
      }
    }
  }

  return dfa.states.filter((s) => reachable.has(s));
}

// calcula la tabla de pares distinguibles segun el algoritmo de la tablita
export function computeDistinctionTable(dfa: DfaDto): DistinctionTableResult {
  const reachable = getReachableStates(dfa);
  const acceptSet = new Set<StateId>(dfa.acceptStates);
  const distinguishable = new Set<string>();
  const dependencies = new Map<string, Set<string>>();

  // marca una pareja y propaga la distincion recursivamente a su lista
  const markDistinguishable = (key: string) => {
    if (distinguishable.has(key)) return;
    distinguishable.add(key);
    const dependents = dependencies.get(key);
    if (dependents) {
      for (const dep of dependents) {
        markDistinguishable(dep);
      }
    }
  };

  for (let i = 0; i < reachable.length; i++) {
    for (let j = i + 1; j < reachable.length; j++) {
      const p = reachable[i];
      const q = reachable[j];
      if (acceptSet.has(p) !== acceptSet.has(q)) {
        distinguishable.add(makePairKey(p, q));
      }
    }
  }

  for (let i = 0; i < reachable.length; i++) {
    for (let j = i + 1; j < reachable.length; j++) {
      const p = reachable[i];
      const q = reachable[j];
      const pair = makePairKey(p, q);
      if (distinguishable.has(pair)) continue;

      let markedNow = false;
      for (const a of dfa.alphabet) {
        const destP = dfa.transitionTable[p]?.[a];
        const destQ = dfa.transitionTable[q]?.[a];

        if ((destP && !destQ) || (!destP && destQ)) {
          markDistinguishable(pair);
          markedNow = true;
          break;
        }

        if (destP && destQ && destP !== destQ) {
          const targetPair = makePairKey(destP, destQ);
          if (distinguishable.has(targetPair)) {
            markDistinguishable(pair);
            markedNow = true;
            break;
          }
        }
      }

      if (!markedNow) {
        for (const a of dfa.alphabet) {
          const destP = dfa.transitionTable[p]?.[a];
          const destQ = dfa.transitionTable[q]?.[a];
          if (destP && destQ && destP !== destQ) {
            const targetPair = makePairKey(destP, destQ);
            if (!dependencies.has(targetPair)) {
              dependencies.set(targetPair, new Set());
            }
            dependencies.get(targetPair)!.add(pair);
          }
        }
      }
    }
  }

  return { states: reachable, distinguishablePairs: distinguishable };
}
