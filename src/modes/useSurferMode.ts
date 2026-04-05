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
