import { useState, useEffect, useRef, useMemo } from 'react';
import { SAMPLE_GRAPHS } from './examples/sampleGraphs';
import { useGraph } from './hooks/useGraph';
import { usePageRank } from './hooks/usePageRank';
import { useSurferMode } from './modes/useSurferMode';
import { useRankFlowMode } from './modes/useRankFlowMode';
import { useWhatIfMode } from './modes/useWhatIfMode';
import type { AppConfig, InteractionMode } from './types';
import CollapsiblePanel from './components/CollapsiblePanel';
import TopBar from './components/TopBar';
import GraphCanvas from './components/GraphCanvas';
import RankDisplay from './components/RankDisplay';
import ConvergenceSpark from './components/ConvergenceSpark';
import ControlPanel from './components/ControlPanel';
import MatrixView from './components/MatrixView';
import MathExplainer from './components/MathExplainer';

const DEFAULT_CONFIG: AppConfig = {
  dampingFactor: 0.85,
  epsilon: 1e-6,
  animationSpeed: 600,
};

export default function App() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [mode, setMode] = useState<InteractionMode>('edit');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const graph = useGraph(SAMPLE_GRAPHS[1]); // start with 6-node web
  const pageRank = usePageRank(
    graph.nodes,
    graph.edges,
    config.dampingFactor,
    config.epsilon,
    config.animationSpeed
  );

  const nodeIds = useMemo(() => graph.nodes.map(n => n.id), [graph.nodes]);

  const { surferState, visitFrequency, reset: resetSurfer } = useSurferMode(
    graph.nodes,
    graph.edges,
    config.dampingFactor,
    config.animationSpeed,
    mode === 'surfer'
  );

  // Reset surfer when switching away from surfer mode
  useEffect(() => {
    if (mode !== 'surfer') resetSurfer();
  }, [mode, resetSurfer]);

  const { inspectedNodeId, inspect, pulses } = useRankFlowMode(
    graph.edges,
    pageRank.prState?.rankVector ?? null,
    pageRank.prState?.transitionMatrix ?? null,
    nodeIds
  );

  const [flowTick, setFlowTick] = useState(0);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    if (mode !== 'rankflow' || pulses.length === 0) {
      cancelAnimationFrame(animFrameRef.current);
      return;
    }
    let last = 0;
    function tick(ts: number) {
      if (ts - last > 16) {
        setFlowTick(t => (t + 1) % 100);
        last = ts;
      }
      animFrameRef.current = requestAnimationFrame(tick);
    }
    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [mode, pulses.length]);

  const whatIf = useWhatIfMode(
    graph.nodes,
    graph.edges,
    pageRank.prState?.rankVector ?? null,
    config.dampingFactor,
    config.epsilon
  );

  // Track pending edge source for shift+click edge creation
  const pendingEdgeSourceRef = useRef<string | null>(null);

  function handleCanvasClick(x: number, y: number) {
    if (mode !== 'edit') return;
    if (pendingEdgeSourceRef.current) {
      pendingEdgeSourceRef.current = null;
      setSelectedNodeId(null);
      return;
    }
    graph.addNode(x, y);
  }

  function handleNodeClick(id: string, e: React.MouseEvent) {
    if (mode === 'edit') {
      if (e.shiftKey) {
        if (!pendingEdgeSourceRef.current) {
          pendingEdgeSourceRef.current = id;
          setSelectedNodeId(id);
        } else {
          graph.addEdge(pendingEdgeSourceRef.current, id);
          pendingEdgeSourceRef.current = null;
          setSelectedNodeId(null);
        }
        return;
      }
      setSelectedEdgeId(null);
      setSelectedNodeId(prev => (prev === id ? null : id));
    } else if (mode === 'rankflow') {
      const newId = id === inspectedNodeId ? null : id;
      setSelectedNodeId(newId);
      inspect(newId);
    }
  }

  function handleEdgeClick(id: string, e: React.MouseEvent) {
    if (mode !== 'edit') return;
    e.stopPropagation();
    setSelectedNodeId(null);
    setSelectedEdgeId(prev => (prev === id ? null : id));
  }

  // Delete selected node or edge on Backspace/Delete
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Backspace' && e.key !== 'Delete') return;
      if (selectedNodeId) { graph.removeNode(selectedNodeId); setSelectedNodeId(null); }
      if (selectedEdgeId) { graph.removeEdge(selectedEdgeId); setSelectedEdgeId(null); }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedNodeId, selectedEdgeId, graph]);

  // Reset selection when mode changes
  useEffect(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    pendingEdgeSourceRef.current = null;
  }, [mode]);

  const nodeLabels = useMemo(() => graph.nodes.map(n => n.label), [graph.nodes]);

  const adjacencyMatrix = useMemo(() => {
    const n = graph.nodes.length;
    if (n === 0) return [];
    const idToIdx = new Map(graph.nodes.map((node, i) => [node.id, i]));
    const A = Array.from({ length: n }, () => new Array(n).fill(0));
    graph.edges.forEach(e => {
      const i = idToIdx.get(e.target);
      const j = idToIdx.get(e.source);
      if (i !== undefined && j !== undefined) A[i][j] = 1;
    });
    return A;
  }, [graph.nodes, graph.edges]);

  return (
    <div className="bg-gray-950 text-gray-100 h-screen flex flex-col overflow-hidden">
      <TopBar
        mode={mode}
        onModeChange={setMode}
        sampleGraphs={SAMPLE_GRAPHS}
        onLoadGraph={graph.loadGraph}
      />

      <div className="flex flex-1 overflow-hidden">
        <GraphCanvas
          nodes={graph.nodes}
          edges={graph.edges}
          rankVector={pageRank.prState?.rankVector ?? null}
          nodeColor={graph.nodeColor}
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
          mode={mode}
          onCanvasClick={handleCanvasClick}
          onNodeClick={handleNodeClick}
          onEdgeClick={handleEdgeClick}
          onNodeDragStart={graph.pinNode}
          onNodeDrag={graph.pinNode}
          onNodeDragEnd={graph.unpinNode}
          surferNodeId={mode === 'surfer' ? surferState.currentNodeId : null}
          flowPulses={mode === 'rankflow' ? pulses : undefined}
          flowTick={flowTick}
          onShiftHover={(_srcId, tgtId) => {
            if (mode === 'edit') whatIf.setHoverTarget(selectedNodeId, tgtId);
          }}
          shiftSourceId={selectedNodeId}
          ghostEdge={mode === 'edit' && whatIf.ghostEdge
            ? { ...whatIf.ghostEdge, isInvalid: whatIf.isInvalid }
            : null}
        />

        <div className="w-56 bg-gray-900 border-l border-gray-800 flex-shrink-0 flex flex-col overflow-y-auto">
          <div className="p-3 flex-1">
            <RankDisplay
              nodes={graph.nodes}
              rankVector={pageRank.prState?.rankVector ?? null}
              nodeColor={graph.nodeColor}
              iteration={pageRank.prState?.iteration ?? 0}
              visitFrequency={mode === 'surfer' ? visitFrequency : undefined}
              whatIfDeltas={mode === 'edit' ? whatIf.deltas : undefined}
            />
            {pageRank.prState && pageRank.prState.deltaHistory.length > 0 && (
              <ConvergenceSpark
                deltaHistory={pageRank.prState.deltaHistory}
                epsilon={config.epsilon}
                converged={pageRank.prState.converged}
              />
            )}
            <ControlPanel
              dampingFactor={config.dampingFactor}
              animationSpeed={config.animationSpeed}
              isPlaying={pageRank.isPlaying}
              iteration={pageRank.prState?.iteration ?? 0}
              lastDelta={pageRank.prState?.deltaHistory.at(-1) ?? null}
              converged={pageRank.prState?.converged ?? false}
              showDanglingWarning={pageRank.showDanglingWarning}
              onDampingChange={d => setConfig(c => ({ ...c, dampingFactor: d }))}
              onSpeedChange={ms => setConfig(c => ({ ...c, animationSpeed: ms }))}
              onPlay={pageRank.play}
              onPause={pageRank.pause}
              onStep={pageRank.step}
              onReset={pageRank.reset}
            />
          </div>
        </div>
      </div>

      <div className="flex-shrink-0">
        <CollapsiblePanel title="Matrix View" subtitle="Adjacency · Transition · Google">
          <MatrixView
            labels={nodeLabels}
            adjacencyMatrix={adjacencyMatrix}
            transitionMatrix={pageRank.prState?.transitionMatrix ?? []}
            googleMatrix={pageRank.prState?.googleMatrix ?? []}
            dampingFactor={config.dampingFactor}
          />
        </CollapsiblePanel>
        <CollapsiblePanel
          title="Math Explainer"
          subtitle={pageRank.prState ? `Iteration ${pageRank.prState.iteration}` : 'Not started'}
        >
          <MathExplainer
            prState={pageRank.prState}
            nodes={graph.nodes}
            dampingFactor={config.dampingFactor}
            epsilon={config.epsilon}
            selectedNodeId={selectedNodeId}
          />
        </CollapsiblePanel>
      </div>
    </div>
  );
}
