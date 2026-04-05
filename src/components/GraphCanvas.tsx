import { useRef } from 'react';
import type { GraphNode, GraphEdge, InteractionMode } from '../types';

interface FlowPulse {
  edgeId: string;
  source: string;
  target: string;
  contribution: number;
}

interface GhostEdge {
  source: string;
  target: string;
  isInvalid: boolean;
}

interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  rankVector: number[] | null;
  nodeColor: (id: string) => string;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  mode: InteractionMode;
  onCanvasClick: (x: number, y: number) => void;
  onNodeClick: (id: string, e: React.MouseEvent) => void;
  onEdgeClick: (id: string, e: React.MouseEvent) => void;
  onNodeDragStart: (id: string, x: number, y: number) => void;
  onNodeDrag: (id: string, x: number, y: number) => void;
  onNodeDragEnd: (id: string) => void;
  ghostEdge?: GhostEdge | null;
  whatIfDeltas?: Record<string, number>;
  surferNodeId?: string | null;
  flowPulses?: FlowPulse[];
  flowTick?: number;
  onShiftHover?: (sourceId: string | null, targetId: string | null) => void;
  shiftSourceId?: string | null;
}

const MIN_R = 12;
const MAX_R = 40;

function nodeRadius(rank: number | undefined): number {
  if (rank === undefined) return (MIN_R + MAX_R) / 2;
  return Math.min(MAX_R, MIN_R + rank * (MAX_R - MIN_R) * 3);
}

export default function GraphCanvas({
  nodes, edges, rankVector, nodeColor,
  selectedNodeId, selectedEdgeId,
  mode,
  onCanvasClick, onNodeClick, onEdgeClick,
  onNodeDragStart, onNodeDrag, onNodeDragEnd,
  ghostEdge,
  surferNodeId,
  flowPulses, flowTick,
  onShiftHover,
  shiftSourceId,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ nodeId: string } | null>(null);

  const nodeIndex = new Map(nodes.map((n, i) => [n.id, i]));
  const rankOf = (id: string) =>
    rankVector ? (rankVector[nodeIndex.get(id) ?? -1] ?? undefined) : undefined;

  function getSvgPoint(e: React.MouseEvent | React.PointerEvent): { x: number; y: number } {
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
    dragRef.current = { nodeId };
    (e.target as Element).setPointerCapture(e.pointerId);
    const { x, y } = getSvgPoint(e);
    onNodeDragStart(nodeId, x, y);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragRef.current) return;
    const { x, y } = getSvgPoint(e);
    onNodeDrag(dragRef.current.nodeId, x, y);
  }

  function handlePointerUp(_e: React.PointerEvent) {
    if (!dragRef.current) return;
    onNodeDragEnd(dragRef.current.nodeId);
    dragRef.current = null;
  }

  // Suppress unused warning for mode (used in future tasks for cursor changes etc.)
  void mode;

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
        onClick={handleSvgClick}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onMouseMove={handleSvgMouseMove}
        onMouseLeave={handleSvgMouseLeave}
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
              onClick={(e) => { e.stopPropagation(); onEdgeClick(edge.id, e); }}
            />
          );
        })}

        {/* Ghost edge (what-if preview) */}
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

        {/* Rank flow pulses */}
        {flowPulses?.map(pulse => {
          const src = nodes.find(n => n.id === pulse.source);
          const tgt = nodes.find(n => n.id === pulse.target);
          if (!src || !tgt) return null;
          const t = ((flowTick ?? 0) % 100) / 100;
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

        {/* Nodes */}
        {nodes.map(node => {
          const r = nodeRadius(rankOf(node.id));
          const color = nodeColor(node.id);
          const isSelected = node.id === selectedNodeId;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x},${node.y})`}
              onClick={(e) => { e.stopPropagation(); onNodeClick(node.id, e); }}
              onPointerDown={(e) => handleNodePointerDown(e, node.id)}
            >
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
              style={{ pointerEvents: 'none' }}
            />
          );
        })()}
      </svg>
    </div>
  );
}
