# PageRank Visualizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fully interactive PageRank visualizer in React/TypeScript where users can edit directed graphs and watch the power iteration algorithm converge in real time.

**Architecture:** Pure frontend — Vite + React 18 + TypeScript + Tailwind. React owns the SVG DOM; D3 is used exclusively for force-simulation math and color scales. All PageRank computation is implemented from scratch in `src/core/`. Five interactive modes (edit, surfer, rankflow, what-if, damping scrub) are implemented as custom hooks in `src/modes/`.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS v3, D3 v7, Recharts, Vitest

---

## File Map

| File | Responsibility |
|---|---|
| `src/types.ts` | Shared interfaces: GraphNode, GraphEdge, PageRankState, AppConfig, InteractionMode |
| `src/core/matrix.ts` | Pure math: matVecMul, l2Norm, l2Delta, normalizeVec |
| `src/core/graph.ts` | buildTransitionMatrix, hasDanglingNodes |
| `src/core/pagerank.ts` | buildGoogleMatrix, buildInitialPageRankState, powerIterationStep |
| `src/examples/sampleGraphs.ts` | 4 pre-built graphs (Simple Cycle, 6-Node Web, Star, Dangling) |
| `src/hooks/useGraph.ts` | Nodes, edges, D3 force sim positions, edit operations |
| `src/hooks/usePageRank.ts` | Rank vector, iteration, matrices, play/step/reset |
| `src/modes/useSurferMode.ts` | Random surfer animation + visit frequency accumulation |
| `src/modes/useRankFlowMode.ts` | Click-node rank contribution pulse animation state |
| `src/modes/useWhatIfMode.ts` | Shift+hover ghost edge + hypothetical rank deltas |
| `src/components/CollapsiblePanel.tsx` | Reusable expandable drawer |
| `src/components/TopBar.tsx` | Title + mode toggle + sample graph buttons |
| `src/components/GraphCanvas.tsx` | SVG renderer + all interaction overlays |
| `src/components/RankDisplay.tsx` | Animated bar chart per node |
| `src/components/ConvergenceSpark.tsx` | Small Recharts sparkline (L2 delta history) |
| `src/components/ControlPanel.tsx` | Damping slider, speed slider, play/step/reset buttons |
| `src/components/MatrixView.tsx` | Adjacency, Transition, Google matrices side-by-side |
| `src/components/MathExplainer.tsx` | Step-by-step guided prose synced to PageRankState |
| `src/App.tsx` | Root layout: TopBar + GraphCanvas + Sidebar + collapsible panels |

---

## Task 1: Project Scaffold

**Files:**
- Create: `vite.config.ts`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `src/index.css`
- Create: `src/main.tsx`

- [ ] **Step 1: Create the Vite project**

```bash
cd /Users/azhou/Coding/page-rank
npm create vite@latest . -- --template react-ts
```

Answer "y" when asked to overwrite (the docs/ folder will not be affected).

- [ ] **Step 2: Install all dependencies**

```bash
npm install
npm install d3 recharts
npm install @types/d3
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind**

Replace `tailwind.config.js` content:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
}
```

- [ ] **Step 4: Add Tailwind directives to CSS**

Replace `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 5: Configure Vitest in vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

- [ ] **Step 6: Add test script to package.json**

In `package.json`, add to the `"scripts"` object:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 7: Update src/main.tsx to import CSS**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 8: Create placeholder App.tsx**

```tsx
export default function App() {
  return <div className="bg-gray-950 text-gray-100 min-h-screen">PageRank Visualizer</div>
}
```

- [ ] **Step 9: Verify the dev server starts**

```bash
npm run dev
```

Expected: server starts at http://localhost:5173 and displays "PageRank Visualizer" on a dark background.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + TypeScript + Tailwind + Vitest"
```

---

## Task 2: Shared Types

**Files:**
- Create: `src/types.ts`

- [ ] **Step 1: Create src/types.ts**

```typescript
export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  source: string; // node id
  target: string; // node id
}

export interface PageRankState {
  rankVector: number[];        // current ranks, indexed by node order
  iteration: number;
  converged: boolean;
  history: number[][];         // rank vectors from all previous iterations
  deltaHistory: number[];      // L2 norm of change per iteration
  transitionMatrix: number[][]; // column-stochastic M
  googleMatrix: number[][];    // G = d*M + (1-d)*(1/n)*E
}

export interface AppConfig {
  dampingFactor: number;       // default 0.85
  epsilon: number;             // convergence threshold, default 1e-6
  animationSpeed: number;      // ms between auto-advance steps, default 600
}

export type InteractionMode = 'edit' | 'surfer' | 'rankflow';
// Note: What-If behavior is a shift-key modifier within edit mode, not a separate mode

export const NODE_COLORS = [
  '#388bfd', '#3fb950', '#f78166', '#d2a8ff',
  '#79c0ff', '#e3b341', '#ff7b72', '#56d364',
];
```

- [ ] **Step 2: Commit**

```bash
git add src/types.ts
git commit -m "feat: add shared TypeScript types"
```

---

## Task 3: Matrix Utilities

**Files:**
- Create: `src/core/matrix.ts`
- Create: `src/core/__tests__/matrix.test.ts`

- [ ] **Step 1: Create the test file first**

```bash
mkdir -p src/core/__tests__
```

Create `src/core/__tests__/matrix.test.ts`:
```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL — `Cannot find module '../matrix'`

- [ ] **Step 3: Implement src/core/matrix.ts**

```typescript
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test
```

Expected: PASS — 7 tests in matrix.test.ts

- [ ] **Step 5: Commit**

```bash
git add src/core/
git commit -m "feat: implement matrix utilities with tests"
```

---

## Task 4: Transition Matrix

**Files:**
- Create: `src/core/graph.ts`
- Create: `src/core/__tests__/graph.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/core/__tests__/graph.test.ts`:
```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL — `Cannot find module '../graph'`

- [ ] **Step 3: Implement src/core/graph.ts**

```typescript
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
```

- [ ] **Step 4: Run tests**

```bash
npm test
```

Expected: PASS — all graph.test.ts tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/core/graph.ts src/core/__tests__/graph.test.ts
git commit -m "feat: implement transition matrix builder with tests"
```

---

## Task 5: Power Iteration

**Files:**
- Create: `src/core/pagerank.ts`
- Create: `src/core/__tests__/pagerank.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/core/__tests__/pagerank.test.ts`:
```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test
```

Expected: FAIL — `Cannot find module '../pagerank'`

- [ ] **Step 3: Implement src/core/pagerank.ts**

```typescript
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
```

- [ ] **Step 4: Run tests**

```bash
npm test
```

Expected: PASS — all tests in pagerank.test.ts pass.

- [ ] **Step 5: Commit**

```bash
git add src/core/pagerank.ts src/core/__tests__/pagerank.test.ts
git commit -m "feat: implement Google matrix + power iteration with tests"
```

---

## Task 6: Sample Graphs

**Files:**
- Create: `src/examples/sampleGraphs.ts`

- [ ] **Step 1: Create src/examples/sampleGraphs.ts**

```bash
mkdir -p src/examples
```

```typescript
import type { GraphNode, GraphEdge } from '../types';

export interface SampleGraph {
  name: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const SAMPLE_GRAPHS: SampleGraph[] = [
  {
    name: 'Simple Cycle',
    nodes: [
      { id: 'A', label: 'A', x: 300, y: 150 },
      { id: 'B', label: 'B', x: 450, y: 300 },
      { id: 'C', label: 'C', x: 150, y: 300 },
    ],
    edges: [
      { id: 'AB', source: 'A', target: 'B' },
      { id: 'BC', source: 'B', target: 'C' },
      { id: 'CA', source: 'C', target: 'A' },
    ],
  },
  {
    name: '6-Node Web',
    nodes: [
      { id: 'A', label: 'A', x: 200, y: 150 },
      { id: 'B', label: 'B', x: 400, y: 100 },
      { id: 'C', label: 'C', x: 550, y: 230 },
      { id: 'D', label: 'D', x: 480, y: 370 },
      { id: 'E', label: 'E', x: 280, y: 380 },
      { id: 'F', label: 'F', x: 160, y: 280 },
    ],
    edges: [
      { id: 'AB', source: 'A', target: 'B' },
      { id: 'BC', source: 'B', target: 'C' },
      { id: 'CD', source: 'C', target: 'D' },
      { id: 'DE', source: 'D', target: 'E' },
      { id: 'EF', source: 'E', target: 'F' },
      { id: 'FA', source: 'F', target: 'A' },
      { id: 'BD', source: 'B', target: 'D' },
      { id: 'CE', source: 'C', target: 'A' },
    ],
  },
  {
    name: 'Star Network',
    nodes: [
      { id: 'HUB', label: 'Hub', x: 300, y: 250 },
      { id: 'S1', label: 'S1', x: 150, y: 130 },
      { id: 'S2', label: 'S2', x: 450, y: 130 },
      { id: 'S3', label: 'S3', x: 150, y: 370 },
      { id: 'S4', label: 'S4', x: 450, y: 370 },
    ],
    edges: [
      { id: 'S1H', source: 'S1', target: 'HUB' },
      { id: 'S2H', source: 'S2', target: 'HUB' },
      { id: 'S3H', source: 'S3', target: 'HUB' },
      { id: 'S4H', source: 'S4', target: 'HUB' },
      { id: 'HS1', source: 'HUB', target: 'S1' },
    ],
  },
  {
    name: 'Dangling Node',
    nodes: [
      { id: 'A', label: 'A', x: 200, y: 200 },
      { id: 'B', label: 'B', x: 400, y: 150 },
      { id: 'C', label: 'C', x: 400, y: 330 },
      { id: 'D', label: 'D', x: 560, y: 240 },
    ],
    edges: [
      { id: 'AB', source: 'A', target: 'B' },
      { id: 'AC', source: 'A', target: 'C' },
      { id: 'BC', source: 'B', target: 'C' },
      { id: 'CD', source: 'C', target: 'D' },
      // D has no out-edges — it is the dangling node
    ],
  },
];
```

- [ ] **Step 2: Commit**

```bash
git add src/examples/sampleGraphs.ts
git commit -m "feat: add 4 sample graphs"
```

---

## Task 7: useGraph Hook

**Files:**
- Create: `src/hooks/useGraph.ts`

- [ ] **Step 1: Create src/hooks/useGraph.ts**

```bash
mkdir -p src/hooks
```

```typescript
import { useState, useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import type { GraphNode, GraphEdge } from '../types';
import { NODE_COLORS } from '../types';
import type { SampleGraph } from '../examples/sampleGraphs';

// D3 simulation node type (extends GraphNode with D3 mutable position fields)
type SimNode = GraphNode & d3.SimulationNodeDatum;

export function useGraph(initial?: SampleGraph) {
  const [nodes, setNodes] = useState<GraphNode[]>(initial?.nodes ?? []);
  const [edges, setEdges] = useState<GraphEdge[]>(initial?.edges ?? []);
  const simRef = useRef<d3.Simulation<SimNode, d3.SimulationLinkDatum<SimNode>> | null>(null);
  const simNodesRef = useRef<SimNode[]>([]);
  // Track the latest nodes without causing effect re-runs
  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  // Restart the force simulation whenever topology changes
  useEffect(() => {
    const currentNodes = nodesRef.current;

    // Preserve existing positions for nodes that haven't changed
    const posMap = new Map(currentNodes.map(n => [n.id, { x: n.x, y: n.y }]));
    simNodesRef.current = currentNodes.map(n => ({
      ...n,
      x: posMap.get(n.id)?.x ?? n.x,
      y: posMap.get(n.id)?.y ?? n.y,
    }));

    const simEdges: d3.SimulationLinkDatum<SimNode>[] = edges.map(e => ({
      source: e.source,
      target: e.target,
    }));

    simRef.current?.stop();

    if (simNodesRef.current.length === 0) return;

    const sim = d3
      .forceSimulation<SimNode>(simNodesRef.current)
      .force('link', d3.forceLink<SimNode, d3.SimulationLinkDatum<SimNode>>(simEdges)
        .id(d => d.id)
        .distance(130))
      .force('charge', d3.forceManyBody<SimNode>().strength(-350))
      .force('center', d3.forceCenter(400, 280))
      .force('collide', d3.forceCollide<SimNode>(50))
      .on('tick', () => {
        setNodes(simNodesRef.current.map(sn => ({
          id: sn.id,
          label: sn.label,
          x: sn.x ?? 0,
          y: sn.y ?? 0,
        })));
      });

    simRef.current = sim;
    return () => sim.stop();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes.length, edges.length]);

  const nodeColor = useCallback((nodeId: string): string => {
    const idx = nodesRef.current.findIndex(n => n.id === nodeId);
    return NODE_COLORS[idx % NODE_COLORS.length];
  }, []);

  const addNode = useCallback((x: number, y: number) => {
    const id = crypto.randomUUID();
    const label = String.fromCharCode(65 + (nodesRef.current.length % 26));
    setNodes(prev => [...prev, { id, label, x, y }]);
  }, []);

  const removeNode = useCallback((id: string) => {
    setNodes(prev => prev.filter(n => n.id !== id));
    setEdges(prev => prev.filter(e => e.source !== id && e.target !== id));
  }, []);

  const addEdge = useCallback((source: string, target: string) => {
    const isDuplicate = edges.some(e => e.source === source && e.target === target);
    if (source === target || isDuplicate) return;
    setEdges(prev => [...prev, { id: crypto.randomUUID(), source, target }]);
  }, [edges]);

  const removeEdge = useCallback((id: string) => {
    setEdges(prev => prev.filter(e => e.id !== id));
  }, []);

  const loadGraph = useCallback((graph: SampleGraph) => {
    simRef.current?.stop();
    setNodes(graph.nodes);
    setEdges(graph.edges);
  }, []);

  const pinNode = useCallback((id: string, x: number, y: number) => {
    const simNode = simNodesRef.current.find(n => n.id === id);
    if (simNode) {
      simNode.fx = x;
      simNode.fy = y;
    }
  }, []);

  const unpinNode = useCallback((id: string) => {
    const simNode = simNodesRef.current.find(n => n.id === id);
    if (simNode) {
      simNode.fx = null;
      simNode.fy = null;
    }
  }, []);

  return { nodes, edges, nodeColor, addNode, removeNode, addEdge, removeEdge, loadGraph, pinNode, unpinNode };
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npm run build 2>&1 | head -30
```

Expected: no type errors related to useGraph.ts (other errors about missing components are fine at this stage).

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useGraph.ts
git commit -m "feat: implement useGraph hook with D3 force simulation"
```

---

## Task 8: usePageRank Hook

**Files:**
- Create: `src/hooks/usePageRank.ts`

- [ ] **Step 1: Create src/hooks/usePageRank.ts**

```typescript
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { GraphNode, GraphEdge, PageRankState } from '../types';
import { buildTransitionMatrix, hasDanglingNodes } from '../core/graph';
import { buildGoogleMatrix, buildInitialPageRankState, powerIterationStep } from '../core/pagerank';

function topoKey(nodes: GraphNode[], edges: GraphEdge[]): string {
  return nodes.map(n => n.id).join(',') + '|' + edges.map(e => `${e.source}:${e.target}`).join(',');
}

export function usePageRank(
  nodes: GraphNode[],
  edges: GraphEdge[],
  dampingFactor: number,
  epsilon: number,
  animationSpeed: number
) {
  const [prState, setPrState] = useState<PageRankState | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Recompute whenever the graph topology or damping factor changes
  const key = useMemo(() => topoKey(nodes, edges), [nodes, edges]);

  useEffect(() => {
    setIsPlaying(false);
    if (nodes.length === 0) {
      setPrState(null);
      return;
    }
    const nodeIds = nodes.map(n => n.id);
    const M = buildTransitionMatrix(nodes.length, edges, nodeIds);
    const G = buildGoogleMatrix(M, dampingFactor);
    setPrState(buildInitialPageRankState(M, G));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, dampingFactor]);

  const step = useCallback(() => {
    setPrState(prev => {
      if (!prev || prev.converged) return prev;
      return powerIterationStep(prev, prev.googleMatrix, epsilon);
    });
  }, [epsilon]);

  const play = useCallback(() => setIsPlaying(true), []);
  const pause = useCallback(() => setIsPlaying(false), []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    if (nodes.length === 0) return;
    const nodeIds = nodes.map(n => n.id);
    const M = buildTransitionMatrix(nodes.length, edges, nodeIds);
    const G = buildGoogleMatrix(M, dampingFactor);
    setPrState(buildInitialPageRankState(M, G));
  }, [nodes, edges, dampingFactor]);

  // Auto-play interval
  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setPrState(prev => {
        if (!prev || prev.converged) {
          setIsPlaying(false);
          return prev;
        }
        return powerIterationStep(prev, prev.googleMatrix, epsilon);
      });
    }, animationSpeed);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, animationSpeed, epsilon]);

  const nodeIds = useMemo(() => nodes.map(n => n.id), [nodes]);
  const showDanglingWarning = useMemo(
    () => dampingFactor === 1.0 && hasDanglingNodes(nodes.length, edges, nodeIds),
    [dampingFactor, nodes.length, edges, nodeIds]
  );

  return { prState, isPlaying, step, play, pause, reset, showDanglingWarning };
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npm run build 2>&1 | head -30
```

Expected: no new type errors.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/usePageRank.ts
git commit -m "feat: implement usePageRank hook with play/step/reset"
```

---

## Task 9: App Shell + CollapsiblePanel

**Files:**
- Create: `src/components/CollapsiblePanel.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create CollapsiblePanel.tsx**

```tsx
import { useState } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export default function CollapsiblePanel({ title, subtitle, defaultOpen = false, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-t border-gray-800">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-gray-900 transition-colors text-left"
      >
        <span className={`text-gray-500 text-xs transition-transform ${open ? 'rotate-90' : ''}`}>▶</span>
        <span className="text-sm font-medium text-gray-300">{title}</span>
        {subtitle && <span className="ml-auto text-xs text-gray-600">{subtitle}</span>}
      </button>
      {open && (
        <div className="bg-gray-950 border-t border-gray-800 px-4 py-3">
          {children}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Replace App.tsx with the full layout skeleton**

```tsx
import { useState } from 'react';
import { SAMPLE_GRAPHS } from './examples/sampleGraphs';
import { useGraph } from './hooks/useGraph';
import { usePageRank } from './hooks/usePageRank';
import type { AppConfig, InteractionMode } from './types';
import CollapsiblePanel from './components/CollapsiblePanel';

const DEFAULT_CONFIG: AppConfig = {
  dampingFactor: 0.85,
  epsilon: 1e-6,
  animationSpeed: 600,
};

export default function App() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [mode, setMode] = useState<InteractionMode>('edit');

  const graph = useGraph(SAMPLE_GRAPHS[1]); // start with 6-node web
  const pageRank = usePageRank(
    graph.nodes,
    graph.edges,
    config.dampingFactor,
    config.epsilon,
    config.animationSpeed
  );

  return (
    <div className="bg-gray-950 text-gray-100 h-screen flex flex-col overflow-hidden">
      {/* Top bar placeholder */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-2.5 flex items-center gap-3 flex-shrink-0">
        <span className="font-semibold text-sm">
          <span className="text-blue-400">PageRank</span> Visualizer
        </span>
        <div className="ml-auto flex gap-2">
          {SAMPLE_GRAPHS.map(g => (
            <button
              key={g.name}
              onClick={() => graph.loadGraph(g)}
              className="text-xs px-2.5 py-1 rounded border border-gray-700 hover:border-blue-500 text-gray-400 hover:text-gray-200 transition-colors"
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Graph canvas placeholder */}
        <div className="flex-1 bg-gray-950 relative flex items-center justify-center">
          <span className="text-gray-700 text-sm">Graph canvas coming in Task 11</span>
          {graph.nodes.length === 0 && (
            <span className="absolute bottom-3 left-3 text-xs text-gray-700 bg-gray-900 px-2 py-1 rounded border border-gray-800">
              Click to add a node
            </span>
          )}
        </div>

        {/* Sidebar placeholder */}
        <div className="w-56 bg-gray-900 border-l border-gray-800 flex-shrink-0 flex flex-col p-3">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            PageRank{pageRank.prState ? ` — iter ${pageRank.prState.iteration}` : ''}
          </div>
          <div className="text-xs text-gray-600">Rank display coming in Task 13</div>
        </div>
      </div>

      {/* Collapsible panels */}
      <div className="flex-shrink-0">
        <CollapsiblePanel title="Matrix View" subtitle="Adjacency · Transition · Google">
          <div className="text-xs text-gray-600">Matrix view coming in Task 15</div>
        </CollapsiblePanel>
        <CollapsiblePanel title="Math Explainer" subtitle="Step-by-step explanation">
          <div className="text-xs text-gray-600">Math explainer coming in Task 16</div>
        </CollapsiblePanel>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Run the dev server and verify layout renders**

```bash
npm run dev
```

Open http://localhost:5173. Expected: dark layout with top bar, sample graph buttons, empty canvas area, sidebar, and two collapsible panels at the bottom.

- [ ] **Step 4: Commit**

```bash
git add src/components/CollapsiblePanel.tsx src/App.tsx
git commit -m "feat: add app shell layout with collapsible panels"
```

---

## Task 10: TopBar + Mode Toggle

**Files:**
- Create: `src/components/TopBar.tsx`
- Modify: `src/App.tsx` (replace inline top bar with TopBar component)

- [ ] **Step 1: Create TopBar.tsx**

```tsx
import type { InteractionMode } from '../types';
import type { SampleGraph } from '../examples/sampleGraphs';

interface Props {
  mode: InteractionMode;
  onModeChange: (m: InteractionMode) => void;
  sampleGraphs: SampleGraph[];
  onLoadGraph: (g: SampleGraph) => void;
}

const MODES: { id: InteractionMode; label: string; title: string }[] = [
  { id: 'edit',     label: 'Edit',   title: 'Add/remove nodes and edges' },
  { id: 'surfer',   label: 'Surfer', title: 'Watch a random surfer traverse the graph' },
  { id: 'rankflow', label: 'Flow',   title: 'Click a node to see incoming rank flow' },
];

export default function TopBar({ mode, onModeChange, sampleGraphs, onLoadGraph }: Props) {
  return (
    <div className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center gap-3 flex-shrink-0">
      <span className="font-semibold text-sm mr-2">
        <span className="text-blue-400">PageRank</span> Visualizer
      </span>

      {/* Mode toggle */}
      <div className="flex rounded-md border border-gray-700 overflow-hidden">
        {MODES.map(m => (
          <button
            key={m.id}
            title={m.title}
            onClick={() => onModeChange(m.id)}
            className={`text-xs px-3 py-1 transition-colors ${
              mode === m.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Sample graphs */}
      <div className="ml-auto flex gap-2">
        {sampleGraphs.map(g => (
          <button
            key={g.name}
            onClick={() => onLoadGraph(g)}
            className="text-xs px-2.5 py-1 rounded border border-gray-700 hover:border-blue-500 text-gray-400 hover:text-gray-200 transition-colors"
          >
            {g.name}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Wire TopBar into App.tsx**

Replace the inline top bar div in App.tsx:
```tsx
import TopBar from './components/TopBar';

// Inside the return, replace the top bar div with:
<TopBar
  mode={mode}
  onModeChange={setMode}
  sampleGraphs={SAMPLE_GRAPHS}
  onLoadGraph={graph.loadGraph}
/>
```

- [ ] **Step 3: Verify mode toggle works in browser**

```bash
npm run dev
```

Click the Edit / Surfer / Flow buttons — active button should turn blue.

- [ ] **Step 4: Commit**

```bash
git add src/components/TopBar.tsx src/App.tsx
git commit -m "feat: add TopBar with mode toggle and sample graph buttons"
```

---

## Task 11: GraphCanvas — Static SVG Render

**Files:**
- Create: `src/components/GraphCanvas.tsx`
- Modify: `src/App.tsx` (replace canvas placeholder with GraphCanvas)

- [ ] **Step 1: Create GraphCanvas.tsx (static render — no interactions yet)**

```tsx
import { useRef } from 'react';
import type { GraphNode, GraphEdge } from '../types';

interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  rankVector: number[] | null; // null if not yet computed
  nodeColor: (id: string) => string;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
}

const MIN_R = 12;
const MAX_R = 40;

function nodeRadius(rank: number | undefined): number {
  if (rank === undefined) return (MIN_R + MAX_R) / 2;
  return MIN_R + rank * (MAX_R - MIN_R) * 3; // scale: top-ranked node approaches MAX_R
}

export default function GraphCanvas({
  nodes, edges, rankVector, nodeColor, selectedNodeId, selectedEdgeId
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  const nodeIndex = new Map(nodes.map((n, i) => [n.id, i]));
  const rankOf = (id: string) =>
    rankVector ? (rankVector[nodeIndex.get(id) ?? -1] ?? undefined) : undefined;

  return (
    <div className="flex-1 relative overflow-hidden bg-gray-950">
      {nodes.length === 0 && (
        <span className="absolute bottom-3 left-3 text-xs text-gray-700 bg-gray-900/80 px-2 py-1 rounded border border-gray-800">
          Click canvas to add a node · Shift+click two nodes to add an edge
        </span>
      )}
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ cursor: 'crosshair' }}
      >
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5"
            markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4b5563" />
          </marker>
          <marker id="arrow-selected" viewBox="0 0 10 10" refX="10" refY="5"
            markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#60a5fa" />
          </marker>
        </defs>

        {/* Edges */}
        {edges.map(edge => {
          const src = nodes.find(n => n.id === edge.source);
          const tgt = nodes.find(n => n.id === edge.target);
          if (!src || !tgt) return null;
          const isSelected = edge.id === selectedEdgeId;

          // Offset endpoints to stop at node circumference
          const dx = tgt.x - src.x;
          const dy = tgt.y - src.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          if (len === 0) return null;
          const srcR = nodeRadius(rankOf(src.id));
          const tgtR = nodeRadius(rankOf(tgt.id));
          const x1 = src.x + (dx / len) * srcR;
          const y1 = src.y + (dy / len) * srcR;
          const x2 = tgt.x - (dx / len) * (tgtR + 6);
          const y2 = tgt.y - (dy / len) * (tgtR + 6);

          return (
            <line
              key={edge.id}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={isSelected ? '#60a5fa' : '#374151'}
              strokeWidth={isSelected ? 2 : 1.5}
              markerEnd={`url(#arrow${isSelected ? '-selected' : ''})`}
              style={{ cursor: 'pointer' }}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map(node => {
          const r = nodeRadius(rankOf(node.id));
          const color = nodeColor(node.id);
          const isSelected = node.id === selectedNodeId;

          return (
            <g key={node.id} transform={`translate(${node.x},${node.y})`}>
              {isSelected && (
                <circle r={r + 4} fill="none" stroke="#60a5fa" strokeWidth={2} opacity={0.6} />
              )}
              <circle
                r={r}
                fill={color}
                opacity={0.85}
                style={{ cursor: 'grab', transition: 'r 0.3s ease' }}
              />
              <text
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontSize={Math.max(10, r * 0.55)}
                fontWeight="600"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
```

- [ ] **Step 2: Wire GraphCanvas into App.tsx**

Add state for selection to App.tsx and replace the canvas placeholder:
```tsx
import { useState } from 'react';
import GraphCanvas from './components/GraphCanvas';

// Add inside App():
const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

// Replace canvas placeholder div with:
<GraphCanvas
  nodes={graph.nodes}
  edges={graph.edges}
  rankVector={pageRank.prState?.rankVector ?? null}
  nodeColor={graph.nodeColor}
  selectedNodeId={selectedNodeId}
  selectedEdgeId={selectedEdgeId}
/>
```

- [ ] **Step 3: Verify graph renders in browser**

```bash
npm run dev
```

Expected: 6-node web graph renders with colored circles and directed edges.

- [ ] **Step 4: Commit**

```bash
git add src/components/GraphCanvas.tsx src/App.tsx
git commit -m "feat: add static SVG graph canvas with node sizing by rank"
```

---

## Task 12: GraphCanvas — Edit Interactions

**Files:**
- Modify: `src/components/GraphCanvas.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Extend GraphCanvas props with interaction handlers**

Replace the Props interface and add event handlers to GraphCanvas.tsx:
```tsx
interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  rankVector: number[] | null;
  nodeColor: (id: string) => string;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  mode: import('../types').InteractionMode;
  onCanvasClick: (x: number, y: number) => void;
  onNodeClick: (id: string, e: React.MouseEvent) => void;
  onEdgeClick: (id: string, e: React.MouseEvent) => void;
  onNodeDragStart: (id: string) => void;
  onNodeDrag: (id: string, x: number, y: number) => void;
  onNodeDragEnd: (id: string) => void;
  // What-if ghost edge (edit mode, shift held)
  ghostEdge?: { source: string; target: string; isInvalid: boolean } | null;
  whatIfDeltas?: Record<string, number>;
}
```

- [ ] **Step 2: Add drag state and event handlers inside GraphCanvas**

Add the following logic inside the `GraphCanvas` function (before the return):
```tsx
const dragRef = useRef<{ nodeId: string; startX: number; startY: number } | null>(null);

function getSvgPoint(e: React.MouseEvent): { x: number; y: number } {
  const svg = svgRef.current!;
  const rect = svg.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function handleSvgClick(e: React.MouseEvent) {
  if (e.target === svgRef.current) {
    const { x, y } = getSvgPoint(e);
    onCanvasClick(x, y);
  }
}

function handleNodePointerDown(e: React.PointerEvent, nodeId: string) {
  e.stopPropagation();
  dragRef.current = { nodeId, startX: e.clientX, startY: e.clientY };
  (e.target as Element).setPointerCapture(e.pointerId);
  onNodeDragStart(nodeId);
}

function handlePointerMove(e: React.PointerEvent) {
  if (!dragRef.current) return;
  const { x, y } = getSvgPoint(e as unknown as React.MouseEvent);
  onNodeDrag(dragRef.current.nodeId, x, y);
}

function handlePointerUp(e: React.PointerEvent) {
  if (!dragRef.current) return;
  onNodeDragEnd(dragRef.current.nodeId);
  dragRef.current = null;
}
```

- [ ] **Step 3: Attach event handlers to the SVG and node elements**

On the `<svg>` element, add:
```tsx
onClick={handleSvgClick}
onPointerMove={handlePointerMove}
onPointerUp={handlePointerUp}
```

On each `<g>` node group, add:
```tsx
onClick={(e) => { e.stopPropagation(); onNodeClick(node.id, e); }}
onPointerDown={(e) => handleNodePointerDown(e, node.id)}
```

On each edge `<line>`, add:
```tsx
onClick={(e) => { e.stopPropagation(); onEdgeClick(edge.id, e); }}
```

- [ ] **Step 4: Add ghost edge rendering**

Inside the SVG, after the edges list and before nodes:
```tsx
{/* Ghost edge for What-If preview */}
{ghostEdge && (() => {
  const src = nodes.find(n => n.id === ghostEdge.source);
  const tgt = nodes.find(n => n.id === ghostEdge.target);
  if (!src || !tgt) return null;
  return (
    <line
      x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
      stroke={ghostEdge.isInvalid ? '#ef4444' : '#60a5fa'}
      strokeWidth={1.5}
      strokeDasharray="6 3"
      opacity={0.6}
      style={{ pointerEvents: 'none' }}
    />
  );
})()}
```

- [ ] **Step 5: Wire interaction handlers in App.tsx**

Add the following logic inside `App()`:
```tsx
const pendingEdgeSourceRef = useRef<string | null>(null);

function handleCanvasClick(x: number, y: number) {
  if (mode !== 'edit') return;
  if (pendingEdgeSourceRef.current) {
    pendingEdgeSourceRef.current = null;
    setSelectedNodeId(null);
    return;
  }
  graph.addNode(x, y);
}

function handleNodeClick(id: string, e: React.MouseEvent) {
  if (mode !== 'edit') return;
  if (e.shiftKey) {
    if (!pendingEdgeSourceRef.current) {
      pendingEdgeSourceRef.current = id;
      setSelectedNodeId(id);
    } else {
      graph.addEdge(pendingEdgeSourceRef.current, id);
      pendingEdgeSourceRef.current = null;
      setSelectedNodeId(null);
    }
    return;
  }
  setSelectedEdgeId(null);
  setSelectedNodeId(prev => (prev === id ? null : id));
}

function handleEdgeClick(id: string, e: React.MouseEvent) {
  if (mode !== 'edit') return;
  e.stopPropagation();
  setSelectedNodeId(null);
  setSelectedEdgeId(prev => (prev === id ? null : id));
}

// Delete on Backspace/Delete key
useEffect(() => {
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Backspace' && e.key !== 'Delete') return;
    if (selectedNodeId) { graph.removeNode(selectedNodeId); setSelectedNodeId(null); }
    if (selectedEdgeId) { graph.removeEdge(selectedEdgeId); setSelectedEdgeId(null); }
  }
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}, [selectedNodeId, selectedEdgeId, graph]);
```

Also add the import for `useRef` and `useEffect` to App.tsx, and update the GraphCanvas JSX to pass the new props:
```tsx
<GraphCanvas
  nodes={graph.nodes}
  edges={graph.edges}
  rankVector={pageRank.prState?.rankVector ?? null}
  nodeColor={graph.nodeColor}
  selectedNodeId={selectedNodeId}
  selectedEdgeId={selectedEdgeId}
  mode={mode}
  onCanvasClick={handleCanvasClick}
  onNodeClick={handleNodeClick}
  onEdgeClick={handleEdgeClick}
  onNodeDragStart={graph.pinNode}
  onNodeDrag={graph.pinNode}
  onNodeDragEnd={graph.unpinNode}
/>
```

- [ ] **Step 6: Test edit interactions in browser**

```bash
npm run dev
```

Verify:
- Click empty canvas → new node appears
- Shift+click node A, then shift+click node B → edge A→B appears
- Click a node to select it (blue ring), press Delete → node removed
- Drag a node → repositions smoothly

- [ ] **Step 7: Commit**

```bash
git add src/components/GraphCanvas.tsx src/App.tsx
git commit -m "feat: add graph editor interactions (add/remove/drag nodes and edges)"
```

---

## Task 13: RankDisplay + ConvergenceSpark

**Files:**
- Create: `src/components/RankDisplay.tsx`
- Create: `src/components/ConvergenceSpark.tsx`
- Modify: `src/App.tsx` (replace sidebar placeholder)

- [ ] **Step 1: Create RankDisplay.tsx**

```tsx
import type { GraphNode } from '../types';

interface Props {
  nodes: GraphNode[];
  rankVector: number[] | null;
  nodeColor: (id: string) => string;
  iteration: number;
  // Optional: what-if deltas overlay
  whatIfDeltas?: Record<string, number>;
}

export default function RankDisplay({ nodes, rankVector, nodeColor, iteration, whatIfDeltas }: Props) {
  if (nodes.length === 0) {
    return <div className="text-xs text-gray-600 py-2">Add nodes to see ranks</div>;
  }

  const sorted = nodes
    .map((n, i) => ({ node: n, rank: rankVector?.[i] ?? 1 / nodes.length }))
    .sort((a, b) => b.rank - a.rank);

  const maxRank = sorted[0]?.rank ?? 1;

  return (
    <div>
      <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
        PageRank{rankVector ? ` — iter ${iteration}` : ' — initializing'}
      </div>
      <div className="space-y-1.5">
        {sorted.map(({ node, rank }) => {
          const color = nodeColor(node.id);
          const barWidth = maxRank > 0 ? (rank / maxRank) * 100 : 0;
          const delta = whatIfDeltas?.[node.id];

          return (
            <div key={node.id} className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded-full flex-shrink-0" style={{ background: color }} />
              <div className="text-xs text-gray-400 w-5">{node.label}</div>
              <div className="flex-1 relative h-1.5 bg-gray-800 rounded-full overflow-visible">
                <div
                  className="h-full rounded-full transition-all duration-400"
                  style={{ width: `${barWidth}%`, background: color, opacity: 0.85 }}
                />
                {/* What-if delta indicator */}
                {delta !== undefined && Math.abs(delta) > 0.001 && (
                  <span
                    className={`absolute -top-3.5 text-[9px] font-medium ${delta > 0 ? 'text-green-400' : 'text-red-400'}`}
                    style={{ left: `${barWidth}%` }}
                  >
                    {delta > 0 ? `+${delta.toFixed(3)}` : delta.toFixed(3)}
                  </span>
                )}
              </div>
              <div className="text-xs w-10 text-right tabular-nums" style={{ color }}>
                {rank.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create ConvergenceSpark.tsx**

```tsx
import { LineChart, Line, ReferenceLine, ResponsiveContainer, Tooltip } from 'recharts';

interface Props {
  deltaHistory: number[];
  epsilon: number;
  converged: boolean;
}

export default function ConvergenceSpark({ deltaHistory, epsilon, converged }: Props) {
  if (deltaHistory.length === 0) return null;

  const data = deltaHistory.map((d, i) => ({ i, delta: d }));

  return (
    <div className="mt-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-500">Convergence</span>
        {converged && (
          <span className="text-[10px] bg-green-900/50 text-green-400 border border-green-800 px-1.5 py-0.5 rounded">
            Converged
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={60}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <Line
            type="monotone"
            dataKey="delta"
            stroke="#60a5fa"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
          <ReferenceLine y={epsilon} stroke="#4ade80" strokeDasharray="4 3" strokeWidth={1} />
          <Tooltip
            contentStyle={{ background: '#1f2937', border: '1px solid #374151', fontSize: 10, padding: '2px 6px' }}
            formatter={(v: number) => [v.toExponential(2), 'Δ']}
            labelFormatter={(i) => `Iteration ${i}`}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex justify-between mt-0.5">
        <span className="text-[9px] text-gray-600">iter 1</span>
        <span className="text-[9px] text-gray-600">ε = {epsilon.toExponential(0)}</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Wire into App.tsx sidebar**

Replace the sidebar placeholder div in App.tsx:
```tsx
import RankDisplay from './components/RankDisplay';
import ConvergenceSpark from './components/ConvergenceSpark';

// Replace sidebar div content with:
<div className="w-56 bg-gray-900 border-l border-gray-800 flex-shrink-0 flex flex-col overflow-y-auto">
  <div className="p-3 flex-1">
    <RankDisplay
      nodes={graph.nodes}
      rankVector={pageRank.prState?.rankVector ?? null}
      nodeColor={graph.nodeColor}
      iteration={pageRank.prState?.iteration ?? 0}
    />
    {pageRank.prState && pageRank.prState.deltaHistory.length > 0 && (
      <ConvergenceSpark
        deltaHistory={pageRank.prState.deltaHistory}
        epsilon={config.epsilon}
        converged={pageRank.prState.converged}
      />
    )}
  </div>
</div>
```

- [ ] **Step 4: Verify rank bars render**

```bash
npm run dev
```

Expected: sidebar shows colored rank bars for each node. Load a sample graph and click Step (from next task) — bars should update.

- [ ] **Step 5: Commit**

```bash
git add src/components/RankDisplay.tsx src/components/ConvergenceSpark.tsx src/App.tsx
git commit -m "feat: add animated rank display and convergence sparkline"
```

---

## Task 14: ControlPanel

**Files:**
- Create: `src/components/ControlPanel.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create ControlPanel.tsx**

```tsx
interface Props {
  dampingFactor: number;
  animationSpeed: number;
  isPlaying: boolean;
  iteration: number;
  lastDelta: number | null;
  converged: boolean;
  showDanglingWarning: boolean;
  onDampingChange: (d: number) => void;
  onSpeedChange: (ms: number) => void;
  onPlay: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
}

export default function ControlPanel({
  dampingFactor, animationSpeed, isPlaying, iteration, lastDelta,
  converged, showDanglingWarning,
  onDampingChange, onSpeedChange, onPlay, onPause, onStep, onReset,
}: Props) {
  return (
    <div className="px-3 py-3 border-t border-gray-800 space-y-3">
      {showDanglingWarning && (
        <div className="text-[10px] text-yellow-400 bg-yellow-900/30 border border-yellow-800 rounded px-2 py-1">
          Graph may not converge — dangling nodes detected
        </div>
      )}

      {/* Damping factor */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Damping d</span>
          <span className="text-blue-400 tabular-nums">{dampingFactor.toFixed(2)}</span>
        </div>
        <input
          type="range" min="0" max="1" step="0.01"
          value={dampingFactor}
          onChange={e => onDampingChange(parseFloat(e.target.value))}
          className="w-full accent-blue-500 h-1"
        />
      </div>

      {/* Animation speed */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Speed</span>
          <span className="text-gray-400 tabular-nums">{animationSpeed}ms</span>
        </div>
        <input
          type="range" min="100" max="2000" step="100"
          value={animationSpeed}
          onChange={e => onSpeedChange(parseInt(e.target.value))}
          className="w-full accent-blue-500 h-1"
        />
      </div>

      {/* Playback buttons */}
      <div className="flex gap-1.5">
        <button
          onClick={isPlaying ? onPause : onPlay}
          disabled={converged}
          className="flex-1 py-1.5 rounded text-xs font-medium bg-blue-700 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          onClick={onStep}
          disabled={converged || isPlaying}
          className="px-3 py-1.5 rounded text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed border border-gray-700 transition-colors"
          title="Advance one iteration"
        >
          ⏭
        </button>
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors"
          title="Reset to iteration 0"
        >
          ↺
        </button>
      </div>

      {/* Stats */}
      <div className="flex justify-between text-[11px]">
        <div>
          <div className="text-gray-500">Iteration</div>
          <div className="text-blue-400 font-semibold tabular-nums">{iteration}</div>
        </div>
        {lastDelta !== null && (
          <div className="text-right">
            <div className="text-gray-500">L2 delta</div>
            <div className="text-green-400 tabular-nums">{lastDelta.toExponential(2)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add ControlPanel to App.tsx sidebar**

Inside the sidebar div, after RankDisplay and ConvergenceSpark:
```tsx
import ControlPanel from './components/ControlPanel';

// Add after ConvergenceSpark:
<ControlPanel
  dampingFactor={config.dampingFactor}
  animationSpeed={config.animationSpeed}
  isPlaying={pageRank.isPlaying}
  iteration={pageRank.prState?.iteration ?? 0}
  lastDelta={pageRank.prState?.deltaHistory.at(-1) ?? null}
  converged={pageRank.prState?.converged ?? false}
  showDanglingWarning={pageRank.showDanglingWarning}
  onDampingChange={d => setConfig(c => ({ ...c, dampingFactor: d }))}
  onSpeedChange={ms => setConfig(c => ({ ...c, animationSpeed: ms }))}
  onPlay={pageRank.play}
  onPause={pageRank.pause}
  onStep={pageRank.step}
  onReset={pageRank.reset}
/>
```

- [ ] **Step 3: Test play/step/reset in browser**

```bash
npm run dev
```

Verify:
- Load "6-Node Web" → ranks initialize to uniform
- Click ▶ Play → iterations advance, node sizes animate, bars update
- Click ⏸ Pause → stops
- Click ↺ → resets to iter 0
- Drag damping slider → ranks immediately recompute

- [ ] **Step 4: Commit**

```bash
git add src/components/ControlPanel.tsx src/App.tsx
git commit -m "feat: add control panel with play/step/reset and damping slider"
```

---

## Task 15: MatrixView Panel

**Files:**
- Create: `src/components/MatrixView.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create MatrixView.tsx**

```tsx
interface MatrixTableProps {
  title: string;
  formula: string;
  matrix: number[][];
  labels: string[];
}

function MatrixTable({ title, formula, matrix, labels }: MatrixTableProps) {
  const maxVal = Math.max(...matrix.flat());

  function cellStyle(val: number): React.CSSProperties {
    const intensity = maxVal > 0 ? val / maxVal : 0;
    return {
      background: `rgba(88,166,255,${intensity * 0.35})`,
      color: intensity > 0.6 ? '#93c5fd' : intensity > 0.2 ? '#c9d1d9' : '#6b7280',
      fontWeight: intensity > 0.6 ? 600 : 400,
    };
  }

  return (
    <div className="flex-shrink-0">
      <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 font-semibold">{title}</div>
      <div className="overflow-x-auto">
        <table className="border-collapse text-[10px] tabular-nums">
          <thead>
            <tr>
              <td className="w-5" />
              {labels.map(l => (
                <td key={l} className="w-8 h-5 text-center text-gray-600 font-medium">{l}</td>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <td className="text-gray-600 font-medium pr-1 text-right">{labels[i]}</td>
                {row.map((val, j) => (
                  <td
                    key={j}
                    className="w-8 h-6 text-center border border-gray-800"
                    style={cellStyle(val)}
                  >
                    {val.toFixed(2)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-[9px] text-gray-600 mt-1 italic">{formula}</div>
    </div>
  );
}

interface Props {
  labels: string[];
  adjacencyMatrix: number[][];
  transitionMatrix: number[][];
  googleMatrix: number[][];
  dampingFactor: number;
}

export default function MatrixView({ labels, adjacencyMatrix, transitionMatrix, googleMatrix, dampingFactor }: Props) {
  const n = labels.length;
  if (n === 0) return <div className="text-xs text-gray-600">Add nodes to see matrices</div>;

  return (
    <div className="flex gap-6 overflow-x-auto pb-1">
      <MatrixTable
        title="Adjacency (A)"
        formula="A[i][j] = 1 if j → i"
        matrix={adjacencyMatrix}
        labels={labels}
      />
      <MatrixTable
        title="Transition (M)"
        formula="M[i][j] = 1 / outDegree(j)"
        matrix={transitionMatrix}
        labels={labels}
      />
      <MatrixTable
        title={`Google (G) — d=${dampingFactor.toFixed(2)}`}
        formula={`G = ${dampingFactor.toFixed(2)}·M + ${(1 - dampingFactor).toFixed(2)}·(1/${n})·E`}
        matrix={googleMatrix}
        labels={labels}
      />
    </div>
  );
}
```

- [ ] **Step 2: Compute adjacency matrix in App.tsx and wire MatrixView**

Add a helper to compute the adjacency matrix in App.tsx, then import MatrixView:
```tsx
import MatrixView from './components/MatrixView';
import { useMemo } from 'react';

// Inside App(), add:
const nodeIds = useMemo(() => graph.nodes.map(n => n.id), [graph.nodes]);
const nodeLabels = useMemo(() => graph.nodes.map(n => n.label), [graph.nodes]);

const adjacencyMatrix = useMemo(() => {
  const n = graph.nodes.length;
  if (n === 0) return [];
  const idToIdx = new Map(graph.nodes.map((node, i) => [node.id, i]));
  const A = Array.from({ length: n }, () => new Array(n).fill(0));
  graph.edges.forEach(e => {
    const i = idToIdx.get(e.target);
    const j = idToIdx.get(e.source);
    if (i !== undefined && j !== undefined) A[i][j] = 1;
  });
  return A;
}, [graph.nodes, graph.edges]);

// Replace the Matrix View collapsible content:
<CollapsiblePanel title="Matrix View" subtitle="Adjacency · Transition · Google">
  <MatrixView
    labels={nodeLabels}
    adjacencyMatrix={adjacencyMatrix}
    transitionMatrix={pageRank.prState?.transitionMatrix ?? []}
    googleMatrix={pageRank.prState?.googleMatrix ?? []}
    dampingFactor={config.dampingFactor}
  />
</CollapsiblePanel>
```

- [ ] **Step 3: Verify matrix panel in browser**

```bash
npm run dev
```

Open the Matrix View panel. Expected: three color-coded matrices with row/column labels. Drag the damping slider → Google matrix updates.

- [ ] **Step 4: Commit**

```bash
git add src/components/MatrixView.tsx src/App.tsx
git commit -m "feat: add matrix view panel with color-coded adjacency/transition/Google matrices"
```

---

## Task 16: MathExplainer Panel

**Files:**
- Create: `src/components/MathExplainer.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create MathExplainer.tsx**

```tsx
import type { PageRankState } from '../types';

interface Props {
  prState: PageRankState | null;
  nodes: { id: string; label: string }[];
  dampingFactor: number;
  epsilon: number;
  selectedNodeId?: string | null;
}

export default function MathExplainer({ prState, nodes, dampingFactor, epsilon, selectedNodeId }: Props) {
  const n = nodes.length;

  if (n === 0) {
    return <p className="text-xs text-gray-600">Add nodes to see the explanation.</p>;
  }

  const nodeLabels = new Map(nodes.map(n => [n.id, n.label]));

  // Find top-ranked node
  const topIdx = prState
    ? prState.rankVector.indexOf(Math.max(...prState.rankVector))
    : -1;
  const topLabel = topIdx >= 0 ? nodes[topIdx]?.label ?? '?' : '?';
  const topRank = prState ? prState.rankVector[topIdx]?.toFixed(4) : '—';

  const lastDelta = prState?.deltaHistory.at(-1);

  return (
    <div className="space-y-3 text-xs text-gray-400 max-w-2xl">
      {/* Setup block */}
      <div>
        <span className="inline-block bg-blue-900/40 text-blue-400 border border-blue-800 text-[10px] font-semibold px-1.5 py-0.5 rounded mb-1.5">
          Setup
        </span>
        <p>
          This graph has <strong className="text-gray-200">{n} pages</strong> and{' '}
          <strong className="text-gray-200">{prState?.transitionMatrix ? 'edges defined' : 'no edges yet'}</strong>.
          We start with a uniform rank vector —
          every page gets <code className="bg-gray-800 px-1 rounded text-blue-300">r₀ = 1/{n} ≈ {(1/n).toFixed(3)}</code>.
          Think of a random web surfer equally likely to be on any page.
        </p>
      </div>

      {/* Google matrix block */}
      <div>
        <span className="inline-block bg-blue-900/40 text-blue-400 border border-blue-800 text-[10px] font-semibold px-1.5 py-0.5 rounded mb-1.5">
          Google Matrix
        </span>
        <p>
          We build{' '}
          <code className="bg-gray-800 px-1 rounded text-blue-300">
            G = {dampingFactor}·M + {(1-dampingFactor).toFixed(2)}·(1/{n})·E
          </code>
          . The damping factor{' '}
          <strong className="text-gray-200">d = {dampingFactor}</strong> means the surfer follows a
          link <strong className="text-gray-200">{(dampingFactor*100).toFixed(0)}%</strong> of the time, and teleports to a
          random page <strong className="text-gray-200">{((1-dampingFactor)*100).toFixed(0)}%</strong> of the time.
          This guarantees convergence for any graph structure.
        </p>
      </div>

      {/* Current iteration block */}
      {prState && prState.iteration > 0 && (
        <div>
          <span className="inline-block bg-green-900/40 text-green-400 border border-green-800 text-[10px] font-semibold px-1.5 py-0.5 rounded mb-1.5">
            Iteration {prState.iteration} ← current
          </span>
          <p>
            After computing{' '}
            <code className="bg-gray-800 px-1 rounded text-blue-300">r{prState.iteration} = G · r{prState.iteration - 1}</code>,
            node <strong className="text-gray-200">{topLabel}</strong> has the highest rank{' '}
            <strong className="text-gray-200">({topRank})</strong>.{' '}
            {lastDelta !== undefined && (
              <>
                The L2 delta is{' '}
                <code className="bg-gray-800 px-1 rounded text-blue-300">{lastDelta.toExponential(2)}</code>
                {prState.converged
                  ? <> — below ε = {epsilon.toExponential(0)}, so we&apos;ve <strong className="text-green-400">converged</strong>.</>
                  : <> — still above ε = {epsilon.toExponential(0)}, so we keep iterating.</>
                }
              </>
            )}
          </p>
        </div>
      )}

      {/* Convergence block */}
      {prState?.converged && (
        <div>
          <span className="inline-block bg-green-900/40 text-green-400 border border-green-800 text-[10px] font-semibold px-1.5 py-0.5 rounded mb-1.5">
            Converged after {prState.iteration} iterations
          </span>
          <p>
            The rank vector is the <strong className="text-gray-200">dominant eigenvector</strong> of G.
            Node <strong className="text-gray-200">{topLabel}</strong> is the most important page because
            it receives the most rank from its highest-ranked inbound links.
            This is exactly what Google&apos;s original algorithm computed.
          </p>
        </div>
      )}

      {/* Selected node breakdown (Rank Flow mode) */}
      {selectedNodeId && prState && (
        <div>
          <span className="inline-block bg-purple-900/40 text-purple-400 border border-purple-800 text-[10px] font-semibold px-1.5 py-0.5 rounded mb-1.5">
            Inspecting {nodeLabels.get(selectedNodeId)}
          </span>
          <p>
            Incoming rank contributions to node{' '}
            <strong className="text-gray-200">{nodeLabels.get(selectedNodeId)}</strong> come from
            pages that link to it, weighted by their own rank divided by their out-degree.
            The total received is its current rank:{' '}
            <code className="bg-gray-800 px-1 rounded text-blue-300">
              {prState.rankVector[nodes.findIndex(n => n.id === selectedNodeId)]?.toFixed(4) ?? '—'}
            </code>
          </p>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Wire MathExplainer into App.tsx**

```tsx
import MathExplainer from './components/MathExplainer';

// Replace the Math Explainer collapsible content:
<CollapsiblePanel title="Math Explainer" subtitle={
  pageRank.prState ? `Iteration ${pageRank.prState.iteration}` : 'Not started'
}>
  <MathExplainer
    prState={pageRank.prState}
    nodes={graph.nodes}
    dampingFactor={config.dampingFactor}
    epsilon={config.epsilon}
    selectedNodeId={selectedNodeId}
  />
</CollapsiblePanel>
```

- [ ] **Step 3: Verify explainer updates during iteration**

```bash
npm run dev
```

Open the Math Explainer panel. Load a graph, click Play — the "current iteration" block should update with each step.

- [ ] **Step 4: Commit**

```bash
git add src/components/MathExplainer.tsx src/App.tsx
git commit -m "feat: add math explainer panel synced to iteration state"
```

---

## Task 17: Random Surfer Mode

**Files:**
- Create: `src/modes/useSurferMode.ts`
- Modify: `src/components/GraphCanvas.tsx` (surfer token overlay)
- Modify: `src/components/RankDisplay.tsx` (visit frequency bars)
- Modify: `src/App.tsx`

- [ ] **Step 1: Create src/modes/useSurferMode.ts**

```bash
mkdir -p src/modes
```

```typescript
import { useState, useRef, useCallback, useEffect } from 'react';
import type { GraphNode, GraphEdge } from '../types';

export interface SurferState {
  currentNodeId: string | null;
  visitCounts: Record<string, number>;
  totalSteps: number;
}

export function useSurferMode(
  nodes: GraphNode[],
  edges: GraphEdge[],
  dampingFactor: number,
  animationSpeed: number,
  active: boolean
) {
  const [state, setState] = useState<SurferState>({
    currentNodeId: null,
    visitCounts: {},
    totalSteps: 0,
  });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Build adjacency list for quick lookup
  const outEdgesRef = useRef<Map<string, string[]>>(new Map());
  useEffect(() => {
    const map = new Map<string, string[]>();
    nodes.forEach(n => map.set(n.id, []));
    edges.forEach(e => map.get(e.source)?.push(e.target));
    outEdgesRef.current = map;
  }, [nodes, edges]);

  const step = useCallback(() => {
    if (nodes.length === 0) return;
    setState(prev => {
      const nodeIds = nodes.map(n => n.id);
      let nextId: string;

      if (!prev.currentNodeId || Math.random() > dampingFactor) {
        // Teleport to a random node
        nextId = nodeIds[Math.floor(Math.random() * nodeIds.length)];
      } else {
        // Follow a random outgoing edge
        const outEdges = outEdgesRef.current.get(prev.currentNodeId) ?? [];
        if (outEdges.length === 0) {
          // Dangling: teleport
          nextId = nodeIds[Math.floor(Math.random() * nodeIds.length)];
        } else {
          nextId = outEdges[Math.floor(Math.random() * outEdges.length)];
        }
      }

      return {
        currentNodeId: nextId,
        visitCounts: { ...prev.visitCounts, [nextId]: (prev.visitCounts[nextId] ?? 0) + 1 },
        totalSteps: prev.totalSteps + 1,
      };
    });
  }, [nodes, dampingFactor]);

  // Auto-run when active
  useEffect(() => {
    if (!active) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(step, animationSpeed);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [active, animationSpeed, step]);

  const reset = useCallback(() => {
    setState({ currentNodeId: null, visitCounts: {}, totalSteps: 0 });
  }, []);

  // Empirical frequency (visit counts normalized to sum to 1)
  const visitFrequency: Record<string, number> = {};
  if (state.totalSteps > 0) {
    nodes.forEach(n => {
      visitFrequency[n.id] = (state.visitCounts[n.id] ?? 0) / state.totalSteps;
    });
  }

  return { surferState: state, visitFrequency, reset };
}
```

- [ ] **Step 2: Add surfer token to GraphCanvas.tsx**

Add a `surferNodeId` prop to GraphCanvas:
```tsx
// Add to Props interface:
surferNodeId?: string | null;
```

Add surfer token rendering inside the SVG (after nodes):
```tsx
{/* Surfer token */}
{surferNodeId && (() => {
  const node = nodes.find(n => n.id === surferNodeId);
  if (!node) return null;
  return (
    <circle
      cx={node.x}
      cy={node.y}
      r={8}
      fill="#fbbf24"
      stroke="#f59e0b"
      strokeWidth={2}
      opacity={0.9}
      style={{ pointerEvents: 'none', transition: 'cx 0.3s ease, cy 0.3s ease' }}
    />
  );
})()}
```

- [ ] **Step 3: Add visit frequency bars to RankDisplay.tsx**

Add `visitFrequency` prop to RankDisplay:
```tsx
// Add to Props interface:
visitFrequency?: Record<string, number>;
```

Inside the rank row, add a second bar after the main one:
```tsx
{visitFrequency && visitFrequency[node.id] !== undefined && (
  <div
    className="absolute top-0 h-full rounded-full opacity-50"
    style={{
      width: `${(visitFrequency[node.id] / (maxRank || 1)) * 100}%`,
      background: '#4ade80',
    }}
  />
)}
```

- [ ] **Step 4: Wire surfer mode into App.tsx**

```tsx
import { useSurferMode } from './modes/useSurferMode';

// Inside App():
const { surferState, visitFrequency, reset: resetSurfer } = useSurferMode(
  graph.nodes,
  graph.edges,
  config.dampingFactor,
  config.animationSpeed,
  mode === 'surfer'
);

// Reset surfer when switching away from surfer mode
useEffect(() => {
  if (mode !== 'surfer') resetSurfer();
}, [mode]);

// Pass to GraphCanvas:
// surferNodeId={mode === 'surfer' ? surferState.currentNodeId : null}

// Pass to RankDisplay:
// visitFrequency={mode === 'surfer' ? visitFrequency : undefined}
```

- [ ] **Step 5: Verify surfer mode in browser**

```bash
npm run dev
```

Switch to Surfer mode. Expected: yellow token bounces around the graph, green visit-frequency bars accumulate alongside blue rank bars and converge toward the same distribution after ~200 steps.

- [ ] **Step 6: Commit**

```bash
git add src/modes/useSurferMode.ts src/components/GraphCanvas.tsx src/components/RankDisplay.tsx src/App.tsx
git commit -m "feat: add random surfer mode with visit frequency visualization"
```

---

## Task 18: Rank Flow Mode

**Files:**
- Create: `src/modes/useRankFlowMode.ts`
- Modify: `src/components/GraphCanvas.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create src/modes/useRankFlowMode.ts**

```typescript
import { useState, useCallback } from 'react';
import type { GraphEdge } from '../types';

export interface FlowPulse {
  edgeId: string;
  source: string;
  target: string;
  contribution: number; // rank contribution value
  progress: number;     // 0..1, animated externally
}

export function useRankFlowMode(
  edges: GraphEdge[],
  rankVector: number[] | null,
  transitionMatrix: number[][] | null,
  nodeIds: string[]
) {
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);

  const inspect = useCallback((nodeId: string | null) => {
    setInspectedNodeId(nodeId);
  }, []);

  // Compute contributions for all incoming edges to the inspected node
  let pulses: FlowPulse[] = [];
  if (inspectedNodeId && rankVector && transitionMatrix) {
    const tgtIdx = nodeIds.indexOf(inspectedNodeId);
    if (tgtIdx >= 0) {
      const incomingEdges = edges.filter(e => e.target === inspectedNodeId);
      pulses = incomingEdges.map(edge => {
        const srcIdx = nodeIds.indexOf(edge.source);
        const contribution = srcIdx >= 0
          ? (rankVector[srcIdx] ?? 0) * (transitionMatrix[tgtIdx]?.[srcIdx] ?? 0)
          : 0;
        return { edgeId: edge.id, source: edge.source, target: edge.target, contribution, progress: 0 };
      });
    }
  }

  return { inspectedNodeId, inspect, pulses };
}
```

- [ ] **Step 2: Add flow pulse rendering to GraphCanvas.tsx**

Add props:
```tsx
// Add to Props:
flowPulses?: import('../modes/useRankFlowMode').FlowPulse[];
flowTick?: number; // incrementing counter to animate pulses
```

Add pulse rendering inside SVG (after edges, before nodes):
```tsx
{/* Rank flow pulses */}
{flowPulses?.map(pulse => {
  const src = nodes.find(n => n.id === pulse.source);
  const tgt = nodes.find(n => n.id === pulse.target);
  if (!src || !tgt) return null;
  const t = (flowTick ?? 0) % 100 / 100; // 0..1 loop
  const px = src.x + (tgt.x - src.x) * t;
  const py = src.y + (tgt.y - src.y) * t;
  const radius = Math.max(3, Math.min(8, pulse.contribution * 60));
  return (
    <circle
      key={`pulse-${pulse.edgeId}`}
      cx={px} cy={py} r={radius}
      fill="#a78bfa"
      opacity={0.75}
      style={{ pointerEvents: 'none' }}
    />
  );
})}
```

- [ ] **Step 3: Wire rank flow mode into App.tsx**

```tsx
import { useRankFlowMode } from './modes/useRankFlowMode';
import { useEffect, useRef, useState } from 'react';

// Inside App():
const { inspectedNodeId, inspect, pulses } = useRankFlowMode(
  graph.edges,
  pageRank.prState?.rankVector ?? null,
  pageRank.prState?.transitionMatrix ?? null,
  nodeIds
);

const [flowTick, setFlowTick] = useState(0);
const animFrameRef = useRef<number>(0);

useEffect(() => {
  if (mode !== 'rankflow' || pulses.length === 0) {
    cancelAnimationFrame(animFrameRef.current);
    return;
  }
  let last = 0;
  function tick(ts: number) {
    if (ts - last > 16) { // ~60fps
      setFlowTick(t => (t + 1) % 100);
      last = ts;
    }
    animFrameRef.current = requestAnimationFrame(tick);
  }
  animFrameRef.current = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(animFrameRef.current);
}, [mode, pulses.length]);

// In handleNodeClick, add rankflow handling:
if (mode === 'rankflow') {
  inspect(id === inspectedNodeId ? null : id);
  setSelectedNodeId(id === inspectedNodeId ? null : id);
  return;
}

// Pass to GraphCanvas:
// flowPulses={mode === 'rankflow' ? pulses : undefined}
// flowTick={flowTick}
```

- [ ] **Step 4: Verify rank flow in browser**

```bash
npm run dev
```

Switch to Flow mode. Click a node — purple pulses should travel inward along incoming edges. Click background → pulses stop.

- [ ] **Step 5: Commit**

```bash
git add src/modes/useRankFlowMode.ts src/components/GraphCanvas.tsx src/App.tsx
git commit -m "feat: add rank flow mode with animated contribution pulses"
```

---

## Task 19: What-If Preview

**Files:**
- Create: `src/modes/useWhatIfMode.ts`
- Modify: `src/components/GraphCanvas.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create src/modes/useWhatIfMode.ts**

```typescript
import { useState, useRef, useCallback } from 'react';
import type { GraphNode, GraphEdge } from '../types';
import { buildTransitionMatrix } from '../core/graph';
import { buildGoogleMatrix, buildInitialPageRankState, powerIterationStep } from '../core/pagerank';

export interface WhatIfResult {
  ghostEdge: { source: string; target: string } | null;
  isInvalid: boolean;
  deltas: Record<string, number>;
  disabled: boolean;
}

export function useWhatIfMode(
  nodes: GraphNode[],
  edges: GraphEdge[],
  currentRankVector: number[] | null,
  dampingFactor: number,
  epsilon: number
): WhatIfResult & { setHoverTarget: (sourceId: string | null, targetId: string | null) => void } {
  const disabled = nodes.length > 25;
  const [result, setResult] = useState<WhatIfResult>({
    ghostEdge: null, isInvalid: false, deltas: {}, disabled,
  });
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setHoverTarget = useCallback((sourceId: string | null, targetId: string | null) => {
    if (!sourceId || !targetId || disabled) {
      setResult({ ghostEdge: null, isInvalid: false, deltas: {}, disabled });
      return;
    }

    const isSelfLoop = sourceId === targetId;
    const isDuplicate = edges.some(e => e.source === sourceId && e.target === targetId);
    const isInvalid = isSelfLoop || isDuplicate;

    setResult(prev => ({
      ...prev,
      ghostEdge: { source: sourceId, target: targetId },
      isInvalid,
      disabled,
    }));

    if (isInvalid || !currentRankVector) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const hypotheticalEdges: GraphEdge[] = [
        ...edges,
        { id: '__whatif__', source: sourceId, target: targetId },
      ];
      const nodeIds = nodes.map(n => n.id);
      const M = buildTransitionMatrix(nodes.length, hypotheticalEdges, nodeIds);
      const G = buildGoogleMatrix(M, dampingFactor);
      let state = buildInitialPageRankState(M, G);
      for (let i = 0; i < 300 && !state.converged; i++) {
        state = powerIterationStep(state, G, epsilon);
      }
      const deltas: Record<string, number> = {};
      nodeIds.forEach((id, idx) => {
        deltas[id] = (state.rankVector[idx] ?? 0) - (currentRankVector[idx] ?? 0);
      });
      setResult(prev => ({ ...prev, deltas }));
    }, 150);
  }, [nodes, edges, currentRankVector, dampingFactor, epsilon, disabled]);

  return { ...result, setHoverTarget };
}
```

- [ ] **Step 2: Add shift+hover to GraphCanvas**

Add to Props:
```tsx
onShiftHover?: (sourceId: string | null, targetId: string | null) => void;
whatIfResult?: import('../modes/useWhatIfMode').WhatIfResult;
shiftSourceId?: string | null;
```

Add `onMouseMove` to the SVG to detect which node is hovered while shift is held:
```tsx
function handleSvgMouseMove(e: React.MouseEvent) {
  if (!e.shiftKey || !onShiftHover) return;
  const { x, y } = getSvgPoint(e);
  const hovered = nodes.find(n => {
    const r = nodeRadius(rankOf(n.id));
    return Math.sqrt((n.x - x) ** 2 + (n.y - y) ** 2) < r + 8;
  });
  onShiftHover(shiftSourceId ?? null, hovered?.id ?? null);
}

function handleSvgMouseLeave() {
  onShiftHover?.(null, null);
}
```

Attach to the `<svg>` element:
```tsx
onMouseMove={handleSvgMouseMove}
onMouseLeave={handleSvgMouseLeave}
```

The ghost edge is already rendered in Task 12. Pass `whatIfResult?.ghostEdge` as the `ghostEdge` prop and `whatIfResult?.isInvalid` for the color.

- [ ] **Step 3: Wire into App.tsx**

```tsx
import { useWhatIfMode } from './modes/useWhatIfMode';

// Inside App():
const whatIf = useWhatIfMode(
  graph.nodes,
  graph.edges,
  pageRank.prState?.rankVector ?? null,
  config.dampingFactor,
  config.epsilon
);

// Update handleNodeClick for shift+click source selection in edit mode:
// (already sets selectedNodeId as the pending source)

// Pass to GraphCanvas:
// onShiftHover={(srcId, tgtId) => {
//   if (mode === 'edit') whatIf.setHoverTarget(selectedNodeId, tgtId);
// }}
// whatIfResult={mode === 'edit' ? whatIf : undefined}
// shiftSourceId={selectedNodeId}

// Pass deltas to RankDisplay:
// whatIfDeltas={mode === 'edit' ? whatIf.deltas : undefined}
```

- [ ] **Step 4: Verify what-if preview in browser**

```bash
npm run dev
```

In Edit mode:
- Shift+click node A (selects as source)
- Hover over node B (shift still held) — ghost dashed edge appears, delta indicators show on rank bars after 150ms
- Hovering a node already connected → red ghost edge, no delta

- [ ] **Step 5: Commit**

```bash
git add src/modes/useWhatIfMode.ts src/components/GraphCanvas.tsx src/App.tsx
git commit -m "feat: add what-if preview with ghost edge and rank delta overlays"
```

---

## Task 20: Polish + Deploy

**Files:**
- Modify: `src/App.tsx` (overflow/layout fixes, empty state)
- Create: `vercel.json`
- Create: `.gitignore` additions

- [ ] **Step 1: Add overflow and layout safeguards to App.tsx**

Ensure the main content area cannot overflow vertically. The App root div already uses `h-screen flex flex-col overflow-hidden`. Verify the sidebar also has `overflow-y-auto` so rank bars scroll when there are many nodes.

In App.tsx sidebar div, ensure:
```tsx
<div className="w-56 bg-gray-900 border-l border-gray-800 flex-shrink-0 flex flex-col overflow-y-auto">
```

- [ ] **Step 2: Add dangling node warning visibility to App**

The `ControlPanel` already receives `showDanglingWarning`. Verify `usePageRank` returns `showDanglingWarning = true` when `dampingFactor === 1.0` and a dangling node exists.

Test manually: load "Dangling Node" sample graph, drag damping to 1.0 — yellow warning should appear.

- [ ] **Step 3: Add .gitignore entries for build artifacts and brainstorm files**

Add to `.gitignore`:
```
dist/
.superpowers/
```

- [ ] **Step 4: Create vercel.json**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

- [ ] **Step 5: Run all tests one final time**

```bash
npm test
```

Expected: all tests in `src/core/__tests__/` pass. Check for any TypeScript errors:
```bash
npm run build
```

Expected: build succeeds with no errors.

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "feat: polish layout, add Vercel config, complete MVP"
```

- [ ] **Step 7: Deploy to Vercel**

```bash
npx vercel
```

Follow the prompts. Link to your Vercel account and deploy. The app will be live at a `*.vercel.app` URL.

- [ ] **Step 8: Add .superpowers to .gitignore and commit**

```bash
echo '.superpowers/' >> .gitignore
git add .gitignore
git commit -m "chore: ignore .superpowers brainstorm files"
```

---

## Summary

| Task | What it builds |
|---|---|
| 1 | Vite + React + TypeScript + Tailwind + Vitest scaffold |
| 2 | Shared TypeScript types |
| 3 | `matrix.ts` — matVecMul, l2Norm, l2Delta, normalizeVec |
| 4 | `graph.ts` — buildTransitionMatrix, hasDanglingNodes |
| 5 | `pagerank.ts` — Google matrix, power iteration |
| 6 | 4 sample graphs |
| 7 | `useGraph` — D3 force sim + graph edit operations |
| 8 | `usePageRank` — play/step/reset, auto-recompute on graph changes |
| 9 | App shell + CollapsiblePanel |
| 10 | TopBar + mode toggle |
| 11 | GraphCanvas static SVG render (nodes, edges, arrows) |
| 12 | GraphCanvas edit interactions (add, remove, drag, shift+edge) |
| 13 | RankDisplay + ConvergenceSpark sidebar |
| 14 | ControlPanel (sliders, play/step/reset, stats) |
| 15 | MatrixView panel |
| 16 | MathExplainer panel |
| 17 | Random Surfer mode |
| 18 | Rank Flow mode |
| 19 | What-If preview mode |
| 20 | Polish + Vercel deploy |
