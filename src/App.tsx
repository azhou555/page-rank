import { useState } from 'react';
import { SAMPLE_GRAPHS } from './examples/sampleGraphs';
import { useGraph } from './hooks/useGraph';
import { usePageRank } from './hooks/usePageRank';
import type { AppConfig, InteractionMode } from './types';
import CollapsiblePanel from './components/CollapsiblePanel';
import TopBar from './components/TopBar';
import GraphCanvas from './components/GraphCanvas';

const DEFAULT_CONFIG: AppConfig = {
  dampingFactor: 0.85,
  epsilon: 1e-6,
  animationSpeed: 600,
};

export default function App() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  void setConfig; // used by future ControlPanel
  const [mode, setMode] = useState<InteractionMode>('edit');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  void setSelectedNodeId; void setSelectedEdgeId; // used by future interaction handlers

  const graph = useGraph(SAMPLE_GRAPHS[1]); // start with 6-node web
  const pageRank = usePageRank(
    graph.nodes,
    graph.edges,
    config.dampingFactor,
    config.epsilon,
    config.animationSpeed
  );

  return (
    <div className="bg-gray-950 text-gray-100 h-screen flex flex-col overflow-hidden">
      <TopBar
        mode={mode}
        onModeChange={setMode}
        sampleGraphs={SAMPLE_GRAPHS}
        onLoadGraph={graph.loadGraph}
      />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        <GraphCanvas
          nodes={graph.nodes}
          edges={graph.edges}
          rankVector={pageRank.prState?.rankVector ?? null}
          nodeColor={graph.nodeColor}
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
        />

        {/* Sidebar placeholder */}
        <div className="w-56 bg-gray-900 border-l border-gray-800 flex-shrink-0 flex flex-col p-3">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            PageRank{pageRank.prState ? ` — iter ${pageRank.prState.iteration}` : ''}
          </div>
          <div className="text-xs text-gray-600">Rank display coming in Task 13</div>
        </div>
      </div>

      {/* Collapsible panels */}
      <div className="flex-shrink-0">
        <CollapsiblePanel title="Matrix View" subtitle="Adjacency · Transition · Google">
          <div className="text-xs text-gray-600">Matrix view coming in Task 15</div>
        </CollapsiblePanel>
        <CollapsiblePanel title="Math Explainer" subtitle="Step-by-step explanation">
          <div className="text-xs text-gray-600">Math explainer coming in Task 16</div>
        </CollapsiblePanel>
      </div>
    </div>
  );
}
