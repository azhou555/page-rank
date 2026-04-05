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
