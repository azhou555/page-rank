import type { PageRankState } from '../types';
import { matVecMul, l2Delta } from './matrix';

/**
 * Build the Google matrix: G = d*M + (1-d)*(1/n)*E
 * Guarantees stochastic, irreducible, aperiodic — convergence assured.
 */
export function buildGoogleMatrix(M: number[][], d: number): number[][] {
  const n = M.length;
  const teleport = (1 - d) / n;
  return M.map(row => row.map(val => d * val + teleport));
}

/** Initial rank vector: uniform distribution r(0) = [1/n, ..., 1/n]. */
export function initRankVector(n: number): number[] {
  return new Array(n).fill(1 / n);
}

/** Build the starting PageRankState (iteration 0). */
export function buildInitialPageRankState(
  transitionMatrix: number[][],
  googleMatrix: number[][]
): PageRankState {
  const n = transitionMatrix.length;
  const rankVector = initRankVector(n);
  return {
    rankVector,
    iteration: 0,
    converged: false,
    history: [rankVector],
    deltaHistory: [],
    transitionMatrix,
    googleMatrix,
  };
}

/**
 * Advance one power iteration: r(t+1) = G * r(t).
 * Returns a new PageRankState (immutable — no mutation).
 */
export function powerIterationStep(
  state: PageRankState,
  googleMatrix: number[][],
  epsilon: number
): PageRankState {
  const newRank = matVecMul(googleMatrix, state.rankVector);
  const delta = l2Delta(newRank, state.rankVector);
  return {
    ...state,
    rankVector: newRank,
    iteration: state.iteration + 1,
    converged: delta < epsilon,
    history: [...state.history, newRank],
    deltaHistory: [...state.deltaHistory, delta],
  };
}
