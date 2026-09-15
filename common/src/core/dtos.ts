import type { AutomatonType, StateId, SymbolChar } from './types.js';

export interface TransitionDto {
  readonly from: StateId;
  readonly symbol: SymbolChar;
  readonly to: StateId;
}

export interface StateMetadataDto {
  readonly id: StateId;
  readonly label?: string;
  readonly isInitial: boolean;
  readonly isAccepting: boolean;
}

export interface NfaDto {
  readonly type: 'NFA';
  readonly states: StateId[];
  readonly alphabet: SymbolChar[];
  readonly transitions: TransitionDto[];
  readonly initialState: StateId;
  readonly acceptStates: StateId[];
  readonly epsilonSymbol: string;
}

export type DfaTransitionTable = Record<StateId, Record<SymbolChar, StateId>>;
export type SubsetStateMap = Record<StateId, StateId[]>;

export interface DfaDto {
  readonly type: 'DFA';
  readonly states: StateId[];
  readonly alphabet: SymbolChar[];
  readonly transitionTable: DfaTransitionTable;
  readonly transitions: TransitionDto[];
  readonly initialState: StateId;
  readonly acceptStates: StateId[];
  readonly originSubsets?: SubsetStateMap;
  readonly directPositions?: Record<StateId, number[]>;
  readonly isMinimized?: boolean;
}

export interface SimulationStepDto {
  readonly stepIndex: number;
  readonly currentStates: StateId[];
  readonly consumedSymbol: SymbolChar | null;
  readonly remainingInput: string;
  readonly nextStates: StateId[];
  readonly explanation?: string;
  readonly previousStates?: StateId[];
}

export interface SimulationResultDto {
  readonly automatonType: AutomatonType;
  readonly inputString: string;
  readonly accepted: boolean;
  readonly executionSteps: SimulationStepDto[];
  readonly finalStates: StateId[];
  readonly executionTimeMs: number;
}

export interface SyntaxTreeNodeDto {
  readonly id: number;
  readonly value: string;
  readonly position?: number;
  readonly nullable: boolean;
  readonly firstpos: number[];
  readonly lastpos: number[];
  readonly leftChildId?: number;
  readonly rightChildId?: number;
}

export interface DirectDfaAnalysisDto {
  readonly syntaxTree: SyntaxTreeNodeDto[];
  readonly followposTable: Record<number, { symbol: string; followpos: number[] }>;
  readonly endMarkerPosition: number;
}

export interface GraphNodeDto {
  readonly id: StateId;
  readonly label: string;
  readonly isInitial: boolean;
  readonly isAccepting: boolean;
}

export interface GraphEdgeDto {
  readonly source: StateId;
  readonly target: StateId;
  readonly label: string;
}

export interface GraphJsonDto {
  readonly nodes: GraphNodeDto[];
  readonly edges: GraphEdgeDto[];
}

export interface AutomataComparisonDto {
  readonly regex: string;
  readonly postfixRegex: string;
  readonly inputString: string;
  readonly nfaSimulation: SimulationResultDto;
  readonly dfaSubsetSimulation: SimulationResultDto;
  readonly dfaMinimizedSimulation: SimulationResultDto;
  readonly dfaDirectSimulation?: SimulationResultDto;
  readonly allAcceptedMatch: boolean;
}

export interface BatchLineResultDto {
  readonly lineNumber: number;
  readonly rawLine: string;
  readonly regex: string;
  readonly isValidRegex: boolean;
  readonly errorMessage?: string;
  readonly postfix?: string;
  readonly nfa?: NfaDto;
  readonly dfaSubset?: DfaDto;
  readonly dfaMinimized?: DfaDto;
  readonly dfaDirect?: DfaDto;
  readonly visualOutputs?: {
    readonly dotNfa?: string;
    readonly dotDfa?: string;
    readonly dotMinDfa?: string;
    readonly mermaidNfa?: string;
    readonly mermaidDfa?: string;
  };
}
