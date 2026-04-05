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
    return () => { sim.stop(); };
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
