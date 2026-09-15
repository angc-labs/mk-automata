import type {
  AutomataComparisonDto,
  BatchLineResultDto,
  DfaDto,
  GraphJsonDto,
  NfaDto,
  SimulationResultDto,
} from '../core/dtos.js';
import type { ParserOptions } from '../core/types.js';
import { buildDirectDfa } from '../automata/dfa/direct-dfa.js';
import { minimizeDfa } from '../automata/dfa/hopcroft.js';
import { buildDfaFromNfa } from '../automata/dfa/subset-construction.js';
import { buildThompsonNfa } from '../automata/nfa/thompson.js';
import { processBatchLines } from '../batch/batch-processor.js';
import { infixToPostfix } from '../parser/shunting-yard.js';
import { compareAutomataPipeline } from '../simulation/comparative-runner.js';
import { simulateDfa } from '../simulation/dfa-simulator.js';
import { simulateNfa } from '../simulation/nfa-simulator.js';
import { toDot } from '../visualization/dot-exporter.js';
import { toJsonGraph } from '../visualization/json-graph-exporter.js';
import { toMermaid } from '../visualization/mermaid-exporter.js';

export interface AutomataBundle {
  readonly regex: string;
  readonly postfix: string;
  readonly alphabet: string[];
  readonly nfa: NfaDto;
  readonly dfaSubset: DfaDto;
  readonly dfaMinimized: DfaDto;
  readonly dfaDirect: DfaDto;
  readonly dot: {
    readonly nfa: string;
    readonly dfa: string;
    readonly minDfa: string;
    readonly directDfa: string;
  };
  readonly mermaid: {
    readonly nfa: string;
    readonly dfa: string;
    readonly minDfa: string;
    readonly directDfa: string;
  };
  readonly jsonGraph: {
    readonly nfa: GraphJsonDto;
    readonly dfa: GraphJsonDto;
    readonly minDfa: GraphJsonDto;
    readonly directDfa: GraphJsonDto;
  };
  readonly simulate: (input: string) => AutomataComparisonDto;
}

export class AutomataEngine {
  // compila una expresion regular y genera todos los automatas y artefactos visuales
  static compile(regex: string, options: ParserOptions = {}): AutomataBundle {
    const postfix = infixToPostfix(regex, options);
    const nfa = buildThompsonNfa(regex, options);
    const dfaSubset = buildDfaFromNfa(nfa);
    const dfaMinimized = minimizeDfa(dfaSubset);
    const dfaDirect = buildDirectDfa(regex, options);

    return {
      regex,
      postfix,
      alphabet: nfa.alphabet,
      nfa,
      dfaSubset,
      dfaMinimized,
      dfaDirect,
      dot: {
        nfa: toDot(nfa, 'AFN_Thompson'),
        dfa: toDot(dfaSubset, 'AFD_Subconjuntos'),
        minDfa: toDot(dfaMinimized, 'AFD_Minimizado'),
        directDfa: toDot(dfaDirect, 'AFD_Directo'),
      },
      mermaid: {
        nfa: toMermaid(nfa),
        dfa: toMermaid(dfaSubset),
        minDfa: toMermaid(dfaMinimized),
        directDfa: toMermaid(dfaDirect),
      },
      jsonGraph: {
        nfa: toJsonGraph(nfa),
        dfa: toJsonGraph(dfaSubset),
        minDfa: toJsonGraph(dfaMinimized),
        directDfa: toJsonGraph(dfaDirect),
      },
      simulate: (input: string) => compareAutomataPipeline(regex, input, options),
    };
  }

  // simula una cadena de entrada sobre un automata finito especifico
  static simulate(automaton: NfaDto | DfaDto, input: string): SimulationResultDto {
    return automaton.type === 'NFA'
      ? simulateNfa(automaton, input)
      : simulateDfa(automaton, input);
  }

  // compara la simulacion de una cadena en todas las representaciones de la expresion
  static compare(
    regex: string,
    input: string,
    options: ParserOptions = {}
  ): AutomataComparisonDto {
    return compareAutomataPipeline(regex, input, options);
  }

  // procesa un lote de expresiones regulares linea por linea
  static processBatch(
    fileContent: string,
    options: ParserOptions = {}
  ): BatchLineResultDto[] {
    return processBatchLines(fileContent, options);
  }
}
