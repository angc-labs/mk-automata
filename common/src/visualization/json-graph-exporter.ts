import type { DfaDto, GraphJsonDto, NfaDto } from '../core/dtos.js';

// convierte un automata finito a estructura json para visualizadores interactivos
export function toJsonGraph(automaton: NfaDto | DfaDto): GraphJsonDto {
  const acceptSet = new Set(automaton.acceptStates);
  const nodes = automaton.states.map((id) => ({
    id,
    label: id,
    isInitial: id === automaton.initialState,
    isAccepting: acceptSet.has(id),
  }));

  const edges = automaton.transitions.map((t) => ({
    source: t.from,
    target: t.to,
    label: t.symbol,
  }));

  return { nodes, edges };
}
