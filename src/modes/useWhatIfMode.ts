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
