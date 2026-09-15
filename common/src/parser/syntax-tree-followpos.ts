import type { InternalTreeNode } from './syntax-tree-node.js';

// calcula la tabla de followpos recorriendo el arbol sintactico
export function computeFollowpos(
  node: InternalTreeNode,
  followposTable: Map<number, Set<number>>
): void {
  if (node.leftChild) {
    computeFollowpos(node.leftChild, followposTable);
  }
  if (node.rightChild) {
    computeFollowpos(node.rightChild, followposTable);
  }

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
