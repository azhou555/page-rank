import { describe, it, expect } from 'vitest'
import { matVecMul, l2Norm, l2Delta, normalizeVec } from '../matrix'

describe('matVecMul', () => {
  it('multiplies identity matrix by vector unchanged', () => {
    const I = [[1,0,0],[0,1,0],[0,0,1]]
    expect(matVecMul(I, [2, 5, 3])).toEqual([2, 5, 3])
  })
  it('multiplies 2x2 matrix correctly', () => {
    const M = [[2, 1], [1, 2]]
    expect(matVecMul(M, [1, 1])).toEqual([3, 3])
  })
  it('multiplies stochastic column by uniform vector (sums preserved)', () => {
    const M = [[0.5, 0.5], [0.5, 0.5]]
    const result = matVecMul(M, [0.5, 0.5])
    expect(result[0] + result[1]).toBeCloseTo(1)
  })
})

describe('l2Norm', () => {
  it('computes norm of 3-4-5 triangle', () => {
    expect(l2Norm([3, 4])).toBeCloseTo(5)
  })
  it('returns 0 for zero vector', () => {
    expect(l2Norm([0, 0, 0])).toBe(0)
  })
})

describe('l2Delta', () => {
  it('measures distance between two vectors', () => {
    expect(l2Delta([4, 0], [1, 0])).toBeCloseTo(3)
  })
  it('returns 0 for identical vectors', () => {
    expect(l2Delta([0.3, 0.7], [0.3, 0.7])).toBeCloseTo(0)
  })
})

describe('normalizeVec', () => {
  it('normalizes to sum to 1', () => {
    const result = normalizeVec([1, 2, 3])
    expect(result.reduce((s, x) => s + x, 0)).toBeCloseTo(1)
    expect(result[0]).toBeCloseTo(1 / 6)
    expect(result[2]).toBeCloseTo(3 / 6)
  })
  it('handles zero vector with uniform fallback', () => {
    const result = normalizeVec([0, 0, 0])
    expect(result).toEqual([1/3, 1/3, 1/3])
  })
})
