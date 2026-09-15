import { END_MARKER } from '../../core/constants.js';
import type { DfaDto, DfaTransitionTable, TransitionDto } from '../../core/dtos.js';
import type { ParserOptions, StateId, SymbolChar } from '../../core/types.js';
import { buildSyntaxTree } from '../../parser/syntax-tree.js';

// serializa un conjunto de posiciones numericas en una clave canonica
function serializePositions(positions: number[]): string {
  return [...positions].sort((a, b) => a - b).join(',');
}

// construye un automata finito determinista directamente desde la expresion regular
export function buildDirectDfa(regex: string, options: ParserOptions = {}): DfaDto {
  const analysis = buildSyntaxTree(regex, options);
  const rootNode = analysis.syntaxTree[analysis.syntaxTree.length - 1];

  const alphabetSet = new Set<SymbolChar>();
  for (const pos of Object.keys(analysis.followposTable)) {
    const sym = analysis.followposTable[Number(pos)].symbol;
    if (sym !== END_MARKER) {
      alphabetSet.add(sym);
    }
  }
  const alphabet = Array.from(alphabetSet).sort();

  const keyToId = new Map<string, StateId>();
  const directPositions: Record<StateId, number[]> = {};
  const transitionTable: DfaTransitionTable = {};
  const transitions: TransitionDto[] = [];
  const states: StateId[] = [];
  const acceptStates: StateId[] = [];

  const initialPositions = [...rootNode.firstpos].sort((a, b) => a - b);
  const initialKey = serializePositions(initialPositions);
  const initialId: StateId = 'D0';

  keyToId.set(initialKey, initialId);
  directPositions[initialId] = initialPositions;
  states.push(initialId);
  transitionTable[initialId] = {};

  const queue: StateId[] = [initialId];
  let stateCounter = 1;

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentPositions = directPositions[currentId];

    if (currentPositions.includes(analysis.endMarkerPosition)) {
      acceptStates.push(currentId);
    }

    for (const symbol of alphabet) {
      const targetPosSet = new Set<number>();

      for (const pos of currentPositions) {
        const entry = analysis.followposTable[pos];
        if (entry && entry.symbol === symbol) {
          for (const fp of entry.followpos) {
            targetPosSet.add(fp);
          }
        }
      }

      if (targetPosSet.size === 0) {
        continue;
      }

      const targetPositions = Array.from(targetPosSet).sort((a, b) => a - b);
      const targetKey = serializePositions(targetPositions);
      let targetId = keyToId.get(targetKey);

      if (!targetId) {
        targetId = `D${stateCounter++}`;
        keyToId.set(targetKey, targetId);
        directPositions[targetId] = targetPositions;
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
    alphabet,
    transitionTable,
    transitions,
    initialState: initialId,
    acceptStates,
    directPositions,
    isMinimized: false,
  };
}
