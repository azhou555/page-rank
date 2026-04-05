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
