import { DEFAULT_EPSILON } from '../../core/constants.js';
import type { NfaDto } from '../../core/dtos.js';
import type { ParserOptions, StateId, Token } from '../../core/types.js';
import { extractAlphabet } from '../../parser/alphabet.js';
import { infixToPostfixTokens } from '../../parser/shunting-yard.js';
import {
  type NfaFragment,
  createConcatFragment,
  createOptionalFragment,
  createPlusFragment,
  createStarFragment,
  createSymbolFragment,
  createUnionFragment,
} from './nfa-fragment.js';

// normaliza y reenumera los estados del fragmento final a numeros contiguos
function normalizeFragment(
  fragment: NfaFragment,
  alphabet: string[],
  epsilonSymbol: string
): NfaDto {
  const stateSet = new Set<StateId>();
  stateSet.add(fragment.start);
  for (const t of fragment.transitions) {
    stateSet.add(t.from);
    stateSet.add(t.to);
  }
  stateSet.add(fragment.end);

  const stateList = Array.from(stateSet);
  const idMap = new Map<StateId, StateId>();
  idMap.set(fragment.start, '0');
  let counter = 1;
  for (const s of stateList) {
    if (s !== fragment.start) {
      idMap.set(s, String(counter++));
    }
  }

  const normalizedStates = Array.from(idMap.values());
  const normalizedTransitions = fragment.transitions.map((t) => ({
    from: idMap.get(t.from)!,
    symbol: t.symbol,
    to: idMap.get(t.to)!,
  }));

  return {
    type: 'NFA',
    states: normalizedStates,
    alphabet,
    transitions: normalizedTransitions,
    initialState: idMap.get(fragment.start)!,
    acceptStates: [idMap.get(fragment.end)!],
    epsilonSymbol,
  };
}

// evalua tokens postfijos para construir el fragmento afn de thompson
function evaluatePostfixTokens(tokens: Token[], epsilonSymbol: string): NfaFragment {
  const stack: NfaFragment[] = [];
  let stateIdCounter = 0;

  // genera un identificador unico de estado temporal
  const nextState = (): StateId => `t_${stateIdCounter++}`;

  for (const token of tokens) {
    switch (token.type) {
      case 'LITERAL':
        stack.push(createSymbolFragment(nextState(), nextState(), token.value));
        break;
      case 'EPSILON':
        stack.push(createSymbolFragment(nextState(), nextState(), epsilonSymbol));
        break;
      case 'UNION': {
        const right = stack.pop()!;
        const left = stack.pop()!;
        stack.push(createUnionFragment(left, right, nextState(), nextState(), epsilonSymbol));
        break;
      }
      case 'CONCAT': {
        const right = stack.pop()!;
        const left = stack.pop()!;
        stack.push(createConcatFragment(left, right));
        break;
      }
      case 'STAR': {
        const target = stack.pop()!;
        stack.push(createStarFragment(target, nextState(), nextState(), epsilonSymbol));
        break;
      }
      case 'PLUS': {
        const target = stack.pop()!;
        stack.push(createPlusFragment(target, nextState(), nextState(), epsilonSymbol));
        break;
      }
      case 'OPTIONAL': {
        const target = stack.pop()!;
        stack.push(createOptionalFragment(target, nextState(), nextState(), epsilonSymbol));
        break;
      }
    }
  }

  if (stack.length !== 1) {
    throw new Error('Expresion regular invalida para construccion de thompson');
  }

  return stack[0];
}

// construye un afn a partir de una expresion regular usando el metodo de thompson
export function buildThompsonNfa(regex: string, options: ParserOptions = {}): NfaDto {
  const epsilon = options.epsilonSymbol ?? DEFAULT_EPSILON;
  const alphabet = extractAlphabet(regex, options);
  const postfixTokens = infixToPostfixTokens(regex, options);
  const finalFragment = evaluatePostfixTokens(postfixTokens, epsilon);
  return normalizeFragment(finalFragment, alphabet, epsilon);
}
