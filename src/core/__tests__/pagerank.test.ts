import { describe, it, expect } from 'vitest'
import { buildGoogleMatrix, buildInitialPageRankState, powerIterationStep } from '../pagerank'
import { buildTransitionMatrix } from '../graph'
import type { GraphEdge } from '../../types'

describe('buildGoogleMatrix', () => {
  it('applies damping correctly to a 2-node matrix', () => {
    const M = [[0, 1], [1, 0]]
    const G = buildGoogleMatrix(M, 0.85)
    // G[i][j] = 0.85 * M[i][j] + (1-0.85)/2 = 0.85 * M[i][j] + 0.075
    expect(G[0][0]).toBeCloseTo(0.075)
    expect(G[0][1]).toBeCloseTo(0.85 + 0.075)
    expect(G[1][0]).toBeCloseTo(0.85 + 0.075)
    expect(G[1][1]).toBeCloseTo(0.075)
  })

  it('columns of G sum to 1 (stochastic)', () => {
    const M = [[0, 1, 0], [1, 0, 0], [0, 0, 1]]
    const G = buildGoogleMatrix(M, 0.85)
    for (let j = 0; j < 3; j++) {
      const colSum = G.reduce((s, row) => s + row[j], 0)
      expect(colSum).toBeCloseTo(1)
    }
  })
})

describe('powerIterationStep', () => {
  it('converges to uniform distribution for 3-node cycle', () => {
    const nodeIds = ['A', 'B', 'C']
    const edges: GraphEdge[] = [
      { id: '1', source: 'A', target: 'B' },
      { id: '2', source: 'B', target: 'C' },
      { id: '3', source: 'C', target: 'A' },
    ]
    const M = buildTransitionMatrix(3, edges, nodeIds)
    const G = buildGoogleMatrix(M, 0.85)
    const state = buildInitialPageRankState(M, G)

    // Uniform is already the fixed point for a symmetric cycle
    const next = powerIterationStep(state, G, 1e-6)
    expect(next.rankVector[0]).toBeCloseTo(1 / 3, 5)
    expect(next.rankVector[1]).toBeCloseTo(1 / 3, 5)
    expect(next.rankVector[2]).toBeCloseTo(1 / 3, 5)
  })

  it('marks converged when L2 delta drops below epsilon', () => {
    const M = [[0.5, 0.5], [0.5, 0.5]]
    const G = buildGoogleMatrix(M, 0.85)
    let state = buildInitialPageRankState(M, G)
    for (let i = 0; i < 200 && !state.converged; i++) {
      state = powerIterationStep(state, G, 1e-6)
    }
    expect(state.converged).toBe(true)
  })

  it('increments iteration count and appends to history', () => {
    const M = [[1, 0], [0, 1]]
    const G = buildGoogleMatrix(M, 0.85)
    let state = buildInitialPageRankState(M, G)
    state = powerIterationStep(state, G, 1e-6)
    expect(state.iteration).toBe(1)
    expect(state.history).toHaveLength(2) // initial + step 1
    expect(state.deltaHistory).toHaveLength(1)
  })
})
