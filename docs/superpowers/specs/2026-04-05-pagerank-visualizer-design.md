# PageRank Visualizer — Design Spec

**Date:** 2026-04-05  
**Status:** Approved  
**Purpose:** Interactive educational web app demonstrating the PageRank algorithm through graph editing, real-time visualization, and guided math explanations. Serves as a resume artifact, deployable educational tool, and personal learning project.

---

## 1. Goals

- Let users build directed graphs (nodes = pages, edges = links) and watch PageRank converge iteration by iteration
- Make the math tangible: the transition matrix, Google matrix, power iteration, and stationary distribution should all be visible and connected to the live state
- Support five interactive modes that reveal how rank flows and responds to structural changes
- Deploy as a polished, shareable app (Vercel); present as a portfolio piece

---

## 2. Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | React 18 + TypeScript | Component model suits the panel-heavy UI |
| Build | Vite | Fast dev server, minimal config |
| Styling | Tailwind CSS | Rapid iteration, dark theme support |
| Graph layout | D3 (force sim + scales only) | React owns the SVG DOM; D3 handles math |
| Math | Custom implementation in `core/` | ~50 lines, maximum learning value |
| Charts | Recharts | Convergence sparkline in sidebar |
| Testing | Vitest | Native to Vite, Jest-compatible API |
| Deploy | Vercel | Free, CI/CD on push |

No backend. All computation is client-side. The crawl-mode stretch goal would require a backend — out of scope for MVP.

---

## 3. Layout

**Layout C — Focused + Collapsible:**

```
┌─────────────────────────────────────────────────────────┐
│  PageRank Visualizer      [Simple Cycle] [6-Node Web].. │  ← top bar + sample graphs
├──────────────────────────────────┬──────────────────────┤
│                                  │  PageRank — iter 12  │
│                                  │  B ██████████  0.310 │
│         Graph Canvas             │  A ███████     0.218 │
│         (SVG, D3 force)          │  C ████        0.174 │
│                                  │  ...                 │
│                                  │  ─────────────────── │
│                                  │  d = 0.85  [slider]  │
│                                  │  [▶ Play] [⏮] [↺]   │
│                                  │  Iter: 12  Δ: 0.004  │
│                                  │  [sparkline chart]   │
├──────────────────────────────────┴──────────────────────┤
│  ▶ Matrix View        Adjacency · Transition · Google   │  ← collapsible
│  ▶ Math Explainer     Iteration 12 of convergence       │  ← collapsible
└─────────────────────────────────────────────────────────┘
```

- Graph canvas takes the remaining viewport height
- Sidebar is fixed 220px wide
- Two collapsible drawers at the bottom (Matrix View, Math Explainer)
- Convergence is a small sparkline in the sidebar (not a separate panel)

---

## 4. Component Structure

```
src/
├── components/
│   ├── TopBar.tsx               # Title + sample graph buttons
│   ├── GraphCanvas.tsx          # SVG renderer — nodes, edges, interaction overlays
│   ├── Sidebar.tsx              # Rank bars, controls, sparkline
│   │   ├── RankDisplay.tsx      # Animated bar chart per node
│   │   ├── ControlPanel.tsx     # Damping slider, speed, play/step/reset
│   │   └── ConvergenceSpark.tsx # Small Recharts line for L2 delta history
│   ├── CollapsiblePanel.tsx     # Reusable expandable drawer
│   ├── MatrixView.tsx           # Adjacency, Transition, Google matrices
│   └── MathExplainer.tsx        # Step-by-step guided prose, synced to state
├── core/
│   ├── graph.ts                 # Adjacency list, transition matrix, dangling node fix
│   ├── pagerank.ts              # Google matrix construction, power iteration step
│   └── matrix.ts                # Multiply, normalize, L2 norm — pure functions
├── hooks/
│   ├── useGraph.ts              # Nodes, edges, D3 force sim positions
│   └── usePageRank.ts           # Rank vector, iteration, history, matrices
├── modes/
│   ├── useSurferMode.ts         # Random surfer animation + visit frequency
│   ├── useRankFlowMode.ts       # Click-node rank flow pulse animation
│   └── useWhatIfMode.ts         # Hover-edge rank preview computation
├── examples/
│   └── sampleGraphs.ts          # 4 pre-built graphs
├── App.tsx
└── main.tsx
```

---

## 5. Data Model

```typescript
interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface GraphEdge {
  id: string;
  source: string;  // node id
  target: string;  // node id
}

interface PageRankState {
  rankVector: number[];       // current ranks, indexed by node order
  iteration: number;
  converged: boolean;
  history: number[][];        // rank vectors from all iterations
  deltaHistory: number[];     // L2 norm per iteration
  transitionMatrix: number[][];
  googleMatrix: number[][];
}

interface AppConfig {
  dampingFactor: number;      // default 0.85
  epsilon: number;            // default 1e-6
  animationSpeed: number;     // ms between auto-advance steps, default 600
}

type InteractionMode = 'edit' | 'surfer' | 'rankflow';
// Note: What-If (E) is a modifier behavior within Edit mode (shift held), not a separate mode
```

---

## 6. Core Algorithms

All implemented in `core/` as pure TypeScript functions with no side effects.

### 6.1 Transition Matrix (`graph.ts`)

Build the column-stochastic matrix M from the adjacency list:
- `M[i][j] = 1 / outDegree(j)` if there's a link from page j to page i
- Dangling nodes (out-degree = 0): replace their column with `1/n` uniform distribution

### 6.2 Google Matrix (`pagerank.ts`)

```
G = d * M + (1 - d) * (1/n) * E
```

Where `d` is the damping factor, `M` is the transition matrix, `E` is the all-ones matrix. This guarantees G is stochastic, irreducible, and aperiodic — convergence is guaranteed for any graph.

### 6.3 Power Iteration (`pagerank.ts`)

```
r(t+1) = G * r(t)
```

Initialize `r(0) = [1/n, ..., 1/n]`. Iterate until `‖r(t+1) − r(t)‖₂ < ε`. Each call to the step function advances one iteration and appends to `history` and `deltaHistory`.

---

## 7. Interactive Modes

The app has three named modes (plus baseline edit mode). A mode toggle in the top bar switches between them. Modes are mutually exclusive. What-If behavior (E) is a shift-key modifier within Edit mode, not a separate mode.

### 7.1 Edit Mode (default)
Add nodes (click canvas), remove nodes (select + delete), add edges (shift+click source then target), remove edges (select + delete), drag to reposition. Graph editing during play mode auto-pauses and resets computation.

### 7.2 Random Surfer Mode (A)
A token animates across the graph. Each step: with probability `d`, follow a random outgoing edge; with probability `1-d`, teleport to a random node. Visit frequency accumulates per node. The sidebar rank bars show two overlaid bars: theoretical PageRank (blue) and empirical visit frequency (green). After ~200 steps the bars converge. Speed controlled by the existing animation speed slider.

### 7.3 Rank Flow Mode (B)
Click any node to enter "inspect" state. Animated pulses travel inward along each incoming edge. Pulse thickness and speed are proportional to the rank contribution from that neighbor: `contribution = rankOf(neighbor) * M[thisNode][neighbor]`. A tooltip on each pulse shows the numeric contribution. Click background to deselect.

### 7.4 Live Graph Editing + Reconvergence (C)
Already covered by Edit Mode — the key implementation detail is that rank bars animate smoothly (CSS transition 400ms) from old values to new after reconvergence, rather than snapping. When a graph edit triggers a reset, bars animate back toward uniform before re-converging.

### 7.5 Damping Factor Live Scrubbing (D)
The damping slider triggers a full recomputation on every change (debounced 50ms). Ranks update in real time as the user drags. At `d = 1.0`, a warning banner appears if dangling nodes are present: "Graph may not converge — dangling nodes detected."

### 7.6 What-If Preview Mode (E)
When hovering over the canvas in edge-drawing position (shift held), a ghost edge renders from the selected source to the hovered target. After a 150ms debounce, a background computation runs power iteration on the hypothetical graph and overlays delta indicators on the rank bars (↑0.04 in green, ↓0.02 in red). Disabled for graphs with more than 25 nodes (tooltip explains why). Clicking commits the edge and triggers normal reconvergence.

---

## 8. Math Explainer Panel

A collapsible drawer at the bottom. Content is driven by the current `PageRankState` and updates on each iteration step. Structure:

- **Setup block** (shown once): node/edge count, initial uniform distribution, intuitive explanation of the random surfer
- **Google Matrix block**: renders the formula with current `d` value substituted, explains teleportation
- **Current Iteration block** (updates each step): states the iteration number, the highest-ranked node and its score, the current L2 delta, and whether it's above/below epsilon
- **Convergence block** (shown after convergence): explains that the result is the dominant eigenvector of G, names the highest-ranked node and explains why (most/highest-ranked inbound links)

If a node is selected (Rank Flow mode), the explainer appends a focused breakdown of that node's incoming rank contributions.

---

## 9. Matrix View Panel

A collapsible drawer at the bottom. Shows three tables side by side: Adjacency (A), Transition (M), Google (G). Each cell is color-coded by value (low = dim, high = blue highlight). Each matrix has a one-line formula caption below it. Updates in real time as the graph is edited or damping is changed. Tables scroll horizontally for graphs larger than 8 nodes.

---

## 10. Sample Graphs

Four pre-built graphs accessible from the top bar:

| Name | Nodes | Description |
|---|---|---|
| Simple Cycle | 3 | A→B→C→A. Equal ranks, good first example |
| 6-Node Toy Web | 6 | From Brin & Page's original paper examples |
| Star Network | 5 | One hub with 4 pages all linking to it. Hub dominates |
| Dangling Node | 4 | One node with no outgoing links. Demonstrates the fix |

---

## 11. Sidebar Details

Fixed 220px right panel. Top section: rank bars (one per node, labeled, color-coded by node color, animated). Middle section: controls (damping slider, speed slider, play/step/reset buttons, iteration counter, L2 delta readout). Bottom section: convergence sparkline (Recharts LineChart, x = iteration, y = L2 delta, log scale, dashed line at epsilon, ~80px tall).

Node colors are assigned from a fixed palette of 8 colors (cycling if >8 nodes). Node size in the graph canvas scales linearly with rank between `minRadius = 12` and `maxRadius = 40`.

---

## 12. Error Handling & Edge Cases

| Scenario | Behavior |
|---|---|
| Empty graph | Controls disabled; canvas shows "Click to add a node" hint |
| Single node, no edges | Rank = 1.0 immediately, convergence badge shown |
| `d = 1.0` with dangling nodes | Warning banner: "Graph may not converge — dangling nodes detected" |
| Graph edit during play | Auto-pause, reset to iteration 0, smooth animation back to uniform |
| What-if hover on self-loop | Ghost edge shown in red; no preview computed |
| What-if hover on duplicate edge | Ghost edge shown in red; no preview computed |
| What-if on graph >25 nodes | Preview disabled; tooltip: "Preview disabled for large graphs" |
| >8 nodes in matrix view | Tables scroll horizontally; cells shrink to fit legibly |

---

## 13. Testing

**Tool:** Vitest (native to Vite).

**Scope:** Full unit test coverage on `core/`. No component tests in MVP.

Key test cases:
- `graph.ts`: transition matrix for known graphs, dangling node column replacement, self-loop handling, empty graph
- `pagerank.ts`: power iteration against analytic result for 3-node cycle, convergence detection at epsilon boundary, single-node graph
- `matrix.ts`: matrix-vector multiply, column normalization, L2 norm

---

## 14. Stretch Goals (v2)

- Crawl mode (requires backend — Node/Express or FastAPI)
- Comparison view: two damping factors side by side
- Eigenvalue decomposition panel
- Export: graph as JSON, matrices as CSV, animation as GIF
- Markov chain interpretation tab
