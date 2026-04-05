/** Multiply an n×n matrix by an n-dimensional vector. */
export function matVecMul(matrix: number[][], vec: number[]): number[] {
  return matrix.map(row => row.reduce((sum, val, j) => sum + val * vec[j], 0));
}

/** L2 (Euclidean) norm of a vector. */
export function l2Norm(v: number[]): number {
  return Math.sqrt(v.reduce((sum, x) => sum + x * x, 0));
}

/** L2 norm of the difference between two vectors. */
export function l2Delta(a: number[], b: number[]): number {
  return l2Norm(a.map((x, i) => x - b[i]));
}

/** Normalize a vector to sum to 1. Falls back to uniform if all-zero. */
export function normalizeVec(v: number[]): number[] {
  const sum = v.reduce((s, x) => s + x, 0);
  if (sum === 0) return v.map(() => 1 / v.length);
  return v.map(x => x / sum);
}
