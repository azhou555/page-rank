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
