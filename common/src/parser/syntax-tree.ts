import { END_MARKER } from '../core/constants.js';
import type { DirectDfaAnalysisDto, SyntaxTreeNodeDto } from '../core/dtos.js';
import type { ParserOptions } from '../core/types.js';
import { infixToPostfixTokens } from './shunting-yard.js';
import { computeFollowpos } from './syntax-tree-followpos.js';
import {
  type InternalTreeNode,
  assignLeafPositions,
  computeNodeProperties,
} from './syntax-tree-node.js';

// aplana el arbol a una lista de nodos dto
function flattenTree(node: InternalTreeNode, list: SyntaxTreeNodeDto[]): void {
  if (node.leftChild) {
    flattenTree(node.leftChild, list);
  }
  if (node.rightChild) {
    flattenTree(node.rightChild, list);
  }

  list.push({
    id: node.id,
    value: node.value,
    position: node.position,
    nullable: node.nullable,
    firstpos: Array.from(node.firstpos).sort((a, b) => a - b),
    lastpos: Array.from(node.lastpos).sort((a, b) => a - b),
    leftChildId: node.leftChild?.id,
    rightChildId: node.rightChild?.id,
  });
}

// construye el arbol sintactico y calcula las propiedades para dfa directo
export function buildSyntaxTree(
  regex: string,
  options: ParserOptions = {}
): DirectDfaAnalysisDto {
  const augmentedRegex = `(${regex})${END_MARKER}`;
  const postfixTokens = infixToPostfixTokens(augmentedRegex, options);

  const stack: InternalTreeNode[] = [];
  let nodeIdCounter = 1;

  for (const token of postfixTokens) {
    switch (token.type) {
      case 'LITERAL':
      case 'EPSILON':
      case 'END_MARKER': {
        stack.push({
          id: nodeIdCounter++,
          value: token.value,
          tokenType: token.type,
          nullable: token.type === 'EPSILON',
          firstpos: new Set(),
          lastpos: new Set(),
        });
        break;
      }

      case 'STAR':
      case 'PLUS':
      case 'OPTIONAL': {
        if (stack.length < 1) {
          throw new Error(`Operando faltante para operador unario '${token.value}'`);
        }
        const child = stack.pop()!;
        stack.push({
          id: nodeIdCounter++,
          value: token.value,
          tokenType: token.type,
          nullable: false,
          firstpos: new Set(),
          lastpos: new Set(),
          leftChild: child,
        });
        break;
      }

      case 'CONCAT':
      case 'UNION': {
        if (stack.length < 2) {
          throw new Error(`Operandos faltantes para operador binario '${token.value}'`);
        }
        const right = stack.pop()!;
        const left = stack.pop()!;
        stack.push({
          id: nodeIdCounter++,
          value: token.value,
          tokenType: token.type,
          nullable: false,
          firstpos: new Set(),
          lastpos: new Set(),
          leftChild: left,
          rightChild: right,
        });
        break;
      }
    }
  }

  if (stack.length !== 1) {
    throw new Error('Error en la construcción del árbol sintáctico: tokens remanentes en la pila');
  }

  const root = stack[0];
  const positionToSymbol = new Map<number, string>();
  const counter = { current: 1 };

  assignLeafPositions(root, counter, positionToSymbol);
  computeNodeProperties(root);

  const followposMap = new Map<number, Set<number>>();
  for (const pos of positionToSymbol.keys()) {
    followposMap.set(pos, new Set());
  }
  computeFollowpos(root, followposMap);

  const dtoList: SyntaxTreeNodeDto[] = [];
  flattenTree(root, dtoList);

  const followposTable: Record<number, { symbol: string; followpos: number[] }> = {};
  let endMarkerPosition = -1;

  for (const [pos, symbol] of positionToSymbol.entries()) {
    const rawFollow = followposMap.get(pos) ?? new Set();
    followposTable[pos] = {
      symbol,
      followpos: Array.from(rawFollow).sort((a, b) => a - b),
    };
    if (symbol === END_MARKER) {
      endMarkerPosition = pos;
    }
  }

  return {
    syntaxTree: dtoList,
    followposTable,
    endMarkerPosition,
  };
}
