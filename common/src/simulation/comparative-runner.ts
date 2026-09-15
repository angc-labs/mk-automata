import type { AutomataComparisonDto } from '../core/dtos.js';
import type { ParserOptions } from '../core/types.js';
import { buildDirectDfa } from '../automata/dfa/direct-dfa.js';
import { minimizeDfa } from '../automata/dfa/hopcroft.js';
import { buildDfaFromNfa } from '../automata/dfa/subset-construction.js';
import { buildThompsonNfa } from '../automata/nfa/thompson.js';
import { infixToPostfix } from '../parser/shunting-yard.js';
import { simulateDfa } from './dfa-simulator.js';
import { simulateNfa } from './nfa-simulator.js';

// ejecuta la cadena sobre todas las variantes de automatas y compara sus resultados
export function compareAutomataPipeline(
  regex: string,
  inputString: string,
  options: ParserOptions = {}
): AutomataComparisonDto {
  const postfixRegex = infixToPostfix(regex, options);
  const nfa = buildThompsonNfa(regex, options);
  const dfaSubset = buildDfaFromNfa(nfa);
  const dfaMinimized = minimizeDfa(dfaSubset);
  const dfaDirect = buildDirectDfa(regex, options);

  const nfaSimulation = simulateNfa(nfa, inputString);
  const dfaSubsetSimulation = simulateDfa(dfaSubset, inputString);
  const dfaMinimizedSimulation = simulateDfa(dfaMinimized, inputString);
  const dfaDirectSimulation = simulateDfa(dfaDirect, inputString);

  const allAcceptedMatch =
    nfaSimulation.accepted === dfaSubsetSimulation.accepted &&
    dfaSubsetSimulation.accepted === dfaMinimizedSimulation.accepted &&
    dfaMinimizedSimulation.accepted === dfaDirectSimulation.accepted;

  return {
    regex,
    postfixRegex,
    inputString,
    nfaSimulation,
    dfaSubsetSimulation,
    dfaMinimizedSimulation,
    dfaDirectSimulation,
    allAcceptedMatch,
  };
}
