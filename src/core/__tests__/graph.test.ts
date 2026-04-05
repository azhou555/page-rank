import { describe, it, expect } from 'vitest'
import { buildTransitionMatrix, hasDanglingNodes } from '../graph'
import type { GraphEdge } from '../../types'

describe('buildTransitionMatrix', () => {
  it('builds correct matrix for simple cycle A→B→C→A', () => {
    const nodeIds = ['A', 'B', 'C']
    const edges: GraphEdge[] = [
      { id: '1', source: 'A', target: 'B' },
      { id: '2', source: 'B', target: 'C' },
      { id: '3', source: 'C', target: 'A' },
    ]
    const M = buildTransitionMatrix(3, edges, nodeIds)
    // rows = target, cols = source
    // M[B][A]=1, M[C][B]=1, M[A][C]=1 (indices: 0=A,1=B,2=C)
    expect(M[1][0]).toBeCloseTo(1) // B receives from A
    expect(M[2][1]).toBeCloseTo(1) // C receives from B
    expect(M[0][2]).toBeCloseTo(1) // A receives from C
    expect(M[0][0]).toBe(0)
    expect(M[1][1]).toBe(0)
  })

  it('splits evenly when a node links to two targets', () => {
    const nodeIds = ['A', 'B', 'C']
    const edges: GraphEdge[] = [
      { id: '1', source: 'A', target: 'B' },
      { id: '2', source: 'A', target: 'C' },
    ]
    const M = buildTransitionMatrix(3, edges, nodeIds)
    expect(M[1][0]).toBeCloseTo(0.5) // B receives 0.5 from A
    expect(M[2][0]).toBeCloseTo(0.5) // C receives 0.5 from A
  })

  it('replaces dangling-node columns with uniform 1/n', () => {
    const nodeIds = ['A', 'B', 'C']
    const edges: GraphEdge[] = [
      { id: '1', source: 'A', target: 'B' }, // only A has out-edge; B and C are dangling
    ]
    const M = buildTransitionMatrix(3, edges, nodeIds)
    // B (index 1) is dangling — its column should be uniform
    expect(M[0][1]).toBeCloseTo(1 / 3)
    expect(M[1][1]).toBeCloseTo(1 / 3)
    expect(M[2][1]).toBeCloseTo(1 / 3)
    // C (index 2) is dangling
    expect(M[0][2]).toBeCloseTo(1 / 3)
  })

  it('returns n×n zero matrix with uniform columns for empty edge list', () => {
    const M = buildTransitionMatrix(2, [], ['X', 'Y'])
    // All nodes dangling → all columns uniform
    expect(M[0][0]).toBeCloseTo(0.5)
    expect(M[1][0]).toBeCloseTo(0.5)
  })
})

describe('hasDanglingNodes', () => {
  it('returns true when a node has no out-edges', () => {
    const edges: GraphEdge[] = [{ id: '1', source: 'A', target: 'B' }]
    expect(hasDanglingNodes(2, edges, ['A', 'B'])).toBe(true) // B has no out-edge
  })

  it('returns false when all nodes have out-edges', () => {
    const edges: GraphEdge[] = [
      { id: '1', source: 'A', target: 'B' },
      { id: '2', source: 'B', target: 'A' },
    ]
    expect(hasDanglingNodes(2, edges, ['A', 'B'])).toBe(false)
  })
})
