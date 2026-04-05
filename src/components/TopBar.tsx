import type { InteractionMode } from '../types';
import type { SampleGraph } from '../examples/sampleGraphs';
import ModeHintBar from './ModeHintBar';

interface Props {
  mode: InteractionMode;
  onModeChange: (m: InteractionMode) => void;
  sampleGraphs: SampleGraph[];
  onLoadGraph: (g: SampleGraph) => void;
}

const MODES: { id: InteractionMode; label: string; title: string }[] = [
  { id: 'edit',     label: 'Edit',   title: 'Add/remove nodes and edges' },
  { id: 'surfer',   label: 'Surfer', title: 'Watch a random surfer traverse the graph' },
  { id: 'rankflow', label: 'Flow',   title: 'Click a node to see incoming rank flow' },
];

export default function TopBar({ mode, onModeChange, sampleGraphs, onLoadGraph }: Props) {
  return (
    <div className="flex-shrink-0">
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center gap-3">
        <span className="font-semibold text-sm mr-2">
          <span className="text-blue-400">PageRank</span> Visualizer
        </span>

        {/* Mode toggle */}
        <div className="flex rounded-md border border-gray-700 overflow-hidden">
          {MODES.map(m => (
            <button
              key={m.id}
              title={m.title}
              onClick={() => onModeChange(m.id)}
              className={`text-xs px-3 py-1 transition-colors ${
                mode === m.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Sample graphs */}
        <div className="ml-auto flex gap-2">
          {sampleGraphs.map(g => (
            <button
              key={g.name}
              onClick={() => onLoadGraph(g)}
              className="text-xs px-2.5 py-1 rounded border border-gray-700 hover:border-blue-500 text-gray-400 hover:text-gray-200 transition-colors"
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>
      <ModeHintBar mode={mode} />
    </div>
  );
}
