import type { AutomatonType, StateId, SymbolChar } from './types.js';


// transicion entre estados
export interface TransitionDto {
  readonly from: StateId;
  readonly symbol: SymbolChar;
  readonly to: StateId;
}

// datos de un estado en el automata
export interface StateMetadataDto {
  readonly id: StateId;
  readonly label?: string;
  readonly isInitial: boolean;
  readonly isAccepting: boolean;
}

// AFN
// M = (Q, Σ, δ, q0, F)
export interface NfaDto {
  readonly type: 'NFA';
  readonly states: StateId[]; // Q: conjunto finito de estados
  readonly alphabet: SymbolChar[]; // Σ: alfabeto formal (sin ε)
  readonly transitions: TransitionDto[]; // δ: función de transición formal
  readonly initialState: StateId; // q0: estado inicial
  readonly acceptStates: StateId[]; // F: conjunto de estados de aceptación
  readonly epsilonSymbol: string; // simbolo de epsilo
}

// estado_origen -> { símbolo -> estado_destino } 
export type DfaTransitionTable = Record<StateId, Record<SymbolChar, StateId>>;
// asocia un estado del AFD con el subconjunto de estados
export type SubsetStateMap = Record<StateId, StateId[]>; 

// DTO formal que codifica un Autómata Finito Determinista (AFD).
// M = (Q, Σ, δ, q0, F)
export interface DfaDto {
  readonly type: 'DFA';
  readonly states: StateId[]; // Q: conjunto finito de estados
  readonly alphabet: SymbolChar[]; // Σ: alfabeto formal
  readonly transitionTable: DfaTransitionTable; // δ: tabla de transición determinista
  readonly transitions: TransitionDto[];
  readonly initialState: StateId; // q0: estado inicial
  readonly acceptStates: StateId[]; // F: conjunto de estados de aceptacion
  readonly originSubsets?: SubsetStateMap;
  readonly directPositions?: Record<StateId, number[]>;
  readonly isMinimized?: boolean; // si fue minimizado
}


// Ppaso individual en la traza de simulacion.
export interface SimulationStepDto {
  readonly stepIndex: number;
  readonly currentStates: StateId[];
  readonly consumedSymbol: SymbolChar | null;
  readonly remainingInput: string;
  readonly nextStates: StateId[];
  readonly explanation?: string;
}

// resultado completo de la simulación de una cadena sobre un automata
export interface SimulationResultDto {
  readonly automatonType: AutomatonType;
  readonly inputString: string;
  readonly accepted: boolean;
  readonly executionSteps: SimulationStepDto[];
  readonly finalStates: StateId[];
  readonly executionTimeMs: number;
}

// nodo del arbol sintáctico para construccion directa de AFD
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

// tabla followpos
export interface DirectDfaAnalysisDto {
  readonly syntaxTree: SyntaxTreeNodeDto[];
  readonly followposTable: Record<number, { symbol: string; followpos: number[] }>;
  readonly endMarkerPosition: number;
}

// nodo del grafo
export interface GraphNodeDto {
  readonly id: StateId;
  readonly label: string;
  readonly isInitial: boolean;
  readonly isAccepting: boolean;
}

// arista del grafo
export interface GraphEdgeDto {
  readonly source: StateId;
  readonly target: StateId;
  readonly label: string;
}

// grafo completo JSON
export interface GraphJsonDto {
  readonly nodes: GraphNodeDto[];
  readonly edges: GraphEdgeDto[];
}

// comparacion de una cadena evaluada en todos los autómatas de una regex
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

// resultdo procesamiento por lotes para una sola línea de archivo.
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
