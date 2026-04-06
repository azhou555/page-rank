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
      <div className="bg-ink-900 border-b border-ink-700 px-5 h-12 flex items-center gap-5">

        {/* Brand */}
        <span className="flex items-baseline gap-2 select-none flex-shrink-0">
          <span className="font-display font-semibold text-xl text-ink-50 leading-none tracking-tight">
            PageRank
          </span>
          <span className="text-xs text-ink-400 font-light tracking-widest uppercase">
            Visualizer
          </span>
        </span>

        {/* Divider */}
        <div className="w-px h-4 bg-ink-600 flex-shrink-0" />

        {/* Mode tabs */}
        <nav className="flex items-stretch h-full">
          {MODES.map(m => (
            <button
              key={m.id}
              title={m.title}
              onClick={() => onModeChange(m.id)}
              className={`relative text-sm font-medium px-4 flex items-center transition-colors ${
                mode === m.id
                  ? 'text-amber-400'
                  : 'text-ink-300 hover:text-ink-100'
              }`}
            >
              {m.label}
              {mode === m.id && (
                <span className="absolute bottom-0 inset-x-4 h-[2px] bg-amber-400 rounded-t" />
              )}
            </button>
          ))}
        </nav>

        {/* Sample graphs */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-ink-500 uppercase tracking-wider mr-1">
            Load
          </span>
          {sampleGraphs.map(g => (
            <button
              key={g.name}
              onClick={() => onLoadGraph(g)}
              className="text-xs text-ink-300 hover:text-ink-100 px-2.5 py-1 border border-ink-600 hover:border-ink-400 rounded transition-colors font-medium"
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
