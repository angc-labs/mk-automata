/**
 * Árbol Sintáctico y cálculo de nullable, firstpos, lastpos y followpos.
 * Basado en las especificaciones teóricas de la cátedra (theory.pdf).
 */

import { END_MARKER } from '../core/constants.js';
import type { DirectDfaAnalysisDto, SyntaxTreeNodeDto } from '../core/dtos.js';
import type { ParserOptions, Token } from '../core/types.js';
import { infixToPostfixTokens } from './shunting-yard.js';

/** Representación interna de un nodo del árbol durante la construcción */
interface InternalTreeNode {
  id: number;
  value: string;
  tokenType: Token['type'];
  position?: number;
  nullable: boolean;
  firstpos: Set<number>;
  lastpos: Set<number>;
  leftChild?: InternalTreeNode;
  rightChild?: InternalTreeNode;
}

/**
 * Numera las hojas del árbol sintáctico de izquierda a derecha (depth-first in-order).
 * Asigna posiciones 1..n a los símbolos del alfabeto y al marcador de fin (#).
 * Las hojas épsilon no reciben posición numérica.
 */
function assignLeafPositions(
  node: InternalTreeNode,
  counter: { current: number },
  positionToSymbol: Map<number, string>
): void {
  if (node.leftChild) {
    assignLeafPositions(node.leftChild, counter, positionToSymbol);
  }

  if (!node.leftChild && !node.rightChild) {
    // Es una hoja
    if (node.tokenType === 'LITERAL' || node.tokenType === 'END_MARKER') {
      const pos = counter.current++;
      node.position = pos;
      node.firstpos = new Set([pos]);
      node.lastpos = new Set([pos]);
      node.nullable = false;
      positionToSymbol.set(pos, node.value);
    } else if (node.tokenType === 'EPSILON') {
      node.nullable = true;
      node.firstpos = new Set();
      node.lastpos = new Set();
    }
  }

  if (node.rightChild) {
    assignLeafPositions(node.rightChild, counter, positionToSymbol);
  }
}

/**
 * Calcula nullable, firstpos y lastpos para cada nodo del árbol sintáctico
 * en recorrido bottom-up (post-orden).
 */
function computeNodeProperties(node: InternalTreeNode): void {
  if (node.leftChild) {
    computeNodeProperties(node.leftChild);
  }
  if (node.rightChild) {
    computeNodeProperties(node.rightChild);
  }

  // Si es hoja, ya fue calculado en assignLeafPositions
  if (!node.leftChild && !node.rightChild) {
    return;
  }

  switch (node.tokenType) {
    case 'UNION': {
      // or: c1 | c2
      const c1 = node.leftChild!;
      const c2 = node.rightChild!;
      node.nullable = c1.nullable || c2.nullable;
      node.firstpos = new Set([...c1.firstpos, ...c2.firstpos]);
      node.lastpos = new Set([...c1.lastpos, ...c2.lastpos]);
      break;
    }

    case 'CONCAT': {
      // concat: c1 . c2
      const c1 = node.leftChild!;
      const c2 = node.rightChild!;
      node.nullable = c1.nullable && c2.nullable;
      node.firstpos = c1.nullable
        ? new Set([...c1.firstpos, ...c2.firstpos])
        : new Set(c1.firstpos);
      node.lastpos = c2.nullable
        ? new Set([...c1.lastpos, ...c2.lastpos])
        : new Set(c2.lastpos);
      break;
    }

    case 'STAR': {
      // kleene star: c1*
      const c1 = node.leftChild!;
      node.nullable = true;
      node.firstpos = new Set(c1.firstpos);
      node.lastpos = new Set(c1.lastpos);
      break;
    }

    case 'PLUS': {
      // positive closure: c1+
      const c1 = node.leftChild!;
      node.nullable = c1.nullable;
      node.firstpos = new Set(c1.firstpos);
      node.lastpos = new Set(c1.lastpos);
      break;
    }

    case 'OPTIONAL': {
      // optional: c1?
      const c1 = node.leftChild!;
      node.nullable = true;
      node.firstpos = new Set(c1.firstpos);
      node.lastpos = new Set(c1.lastpos);
      break;
    }
  }
}

/**
 * Calcula la tabla de followpos recorriendo el árbol.
 */
function computeFollowpos(
  node: InternalTreeNode,
  followposTable: Map<number, Set<number>>
): void {
  if (node.leftChild) {
    computeFollowpos(node.leftChild, followposTable);
  }
  if (node.rightChild) {
    computeFollowpos(node.rightChild, followposTable);
  }

  // Regla 1: Concatenación (c1 . c2)
  // Para cada i in lastpos(c1), followpos(i) incluye firstpos(c2)
  if (node.tokenType === 'CONCAT') {
    const c1 = node.leftChild!;
    const c2 = node.rightChild!;
    for (const i of c1.lastpos) {
      const currentFollow = followposTable.get(i) ?? new Set();
      for (const fp of c2.firstpos) {
        currentFollow.add(fp);
      }
      followposTable.set(i, currentFollow);
    }
  }

  // Regla 2: Cerradura Kleene (c1*) o Positiva (c1+)
  // Para cada i in lastpos(c1), followpos(i) incluye firstpos(c1)
  if (node.tokenType === 'STAR' || node.tokenType === 'PLUS') {
    const c1 = node.leftChild!;
    for (const i of c1.lastpos) {
      const currentFollow = followposTable.get(i) ?? new Set();
      for (const fp of c1.firstpos) {
        currentFollow.add(fp);
      }
      followposTable.set(i, currentFollow);
    }
  }
}

/**
 * Aplana el árbol a una lista de SyntaxTreeNodeDto.
 */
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

/**
 * Construye el árbol sintáctico para la expresión regular aumentada (r)#
 * y calcula nullable, firstpos, lastpos y la tabla followpos.
 */
export function buildSyntaxTree(
  regex: string,
  options: ParserOptions = {}
): DirectDfaAnalysisDto {
  // Aumentar la expresión: ((regex))#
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

  // 1. Asignar posiciones 1..n a las hojas
  assignLeafPositions(root, counter, positionToSymbol);

  // 2. Calcular nullable, firstpos y lastpos bottom-up
  computeNodeProperties(root);

  // 3. Inicializar y calcular followpos
  const followposMap = new Map<number, Set<number>>();
  for (const pos of positionToSymbol.keys()) {
    followposMap.set(pos, new Set());
  }
  computeFollowpos(root, followposMap);

  // 4. Formatear salida DTO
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
