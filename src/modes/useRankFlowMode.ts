import { useState, useCallback } from 'react';
import type { GraphEdge } from '../types';

export interface FlowPulse {
  edgeId: string;
  source: string;
  target: string;
  contribution: number;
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
        return { edgeId: edge.id, source: edge.source, target: edge.target, contribution };
      });
    }
  }

  return { inspectedNodeId, inspect, pulses };
}
