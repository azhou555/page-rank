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
