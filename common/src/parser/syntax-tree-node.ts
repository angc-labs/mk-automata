import type { Token } from '../core/types.js';

export interface InternalTreeNode {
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

// numera las hojas del arbol sintactico de izquierda a derecha
export function assignLeafPositions(
  node: InternalTreeNode,
  counter: { current: number },
  positionToSymbol: Map<number, string>
): void {
  if (node.leftChild) {
    assignLeafPositions(node.leftChild, counter, positionToSymbol);
  }

  if (!node.leftChild && !node.rightChild) {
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

// calcula nullable firstpos y lastpos para cada nodo del arbol
export function computeNodeProperties(node: InternalTreeNode): void {
  if (node.leftChild) {
    computeNodeProperties(node.leftChild);
  }
  if (node.rightChild) {
    computeNodeProperties(node.rightChild);
  }

  if (!node.leftChild && !node.rightChild) {
    return;
  }

  switch (node.tokenType) {
    case 'UNION': {
      const c1 = node.leftChild!;
      const c2 = node.rightChild!;
      node.nullable = c1.nullable || c2.nullable;
      node.firstpos = new Set([...c1.firstpos, ...c2.firstpos]);
      node.lastpos = new Set([...c1.lastpos, ...c2.lastpos]);
      break;
    }

    case 'CONCAT': {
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
      const c1 = node.leftChild!;
      node.nullable = true;
      node.firstpos = new Set(c1.firstpos);
      node.lastpos = new Set(c1.lastpos);
      break;
    }

    case 'PLUS': {
      const c1 = node.leftChild!;
      node.nullable = c1.nullable;
      node.firstpos = new Set(c1.firstpos);
      node.lastpos = new Set(c1.lastpos);
      break;
    }

    case 'OPTIONAL': {
      const c1 = node.leftChild!;
      node.nullable = true;
      node.firstpos = new Set(c1.firstpos);
      node.lastpos = new Set(c1.lastpos);
      break;
    }
  }
}
