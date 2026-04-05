import type { GraphEdge } from '../types';

/**
 * Build a column-stochastic transition matrix M.
 * M[i][j] = 1/outDegree(j) if page j links to page i.
 * Dangling nodes (zero out-degree) get uniform columns (1/n).
 */
export function buildTransitionMatrix(
  n: number,
  edges: GraphEdge[],
  nodeIds: string[]
): number[][] {
  const idToIdx = new Map(nodeIds.map((id, i) => [id, i]));

  // Count out-degrees
  const outDegree = new Array(n).fill(0);
  for (const edge of edges) {
    const j = idToIdx.get(edge.source);
    if (j !== undefined) outDegree[j]++;
  }

  // Build matrix — initialize all zeros
  const M: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  // Fill in non-dangling columns from edges
  for (const edge of edges) {
    const i = idToIdx.get(edge.target);
    const j = idToIdx.get(edge.source);
    if (i !== undefined && j !== undefined && outDegree[j] > 0) {
      M[i][j] = 1 / outDegree[j];
    }
  }

  // Replace dangling-node columns with uniform 1/n
  for (let j = 0; j < n; j++) {
    if (outDegree[j] === 0) {
      for (let i = 0; i < n; i++) {
        M[i][j] = 1 / n;
      }
    }
  }

  return M;
}

/** Returns true if any node has no outgoing edges. */
export function hasDanglingNodes(
  _n: number,
  edges: GraphEdge[],
  nodeIds: string[]
): boolean {
  const hasOutEdge = new Set(edges.map(e => e.source));
  return nodeIds.some(id => !hasOutEdge.has(id));
}
