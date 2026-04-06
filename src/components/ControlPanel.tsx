interface Props {
  dampingFactor: number;
  animationSpeed: number;
  isPlaying: boolean;
  iteration: number;
  lastDelta: number | null;
  converged: boolean;
  showDanglingWarning: boolean;
  onDampingChange: (d: number) => void;
  onSpeedChange: (ms: number) => void;
  onPlay: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
}

export default function ControlPanel({
  dampingFactor, animationSpeed, isPlaying, iteration, lastDelta,
  converged, showDanglingWarning,
  onDampingChange, onSpeedChange, onPlay, onPause, onStep, onReset,
}: Props) {
  return (
    <div className="mt-4 pt-4 border-t border-ink-700 space-y-4">

      {showDanglingWarning && (
        <div className="text-xs text-amber-300 bg-amber-600/10 border border-amber-600/25 rounded px-3 py-2 leading-relaxed">
          ⚠ Dangling nodes detected — rank pools without teleportation
        </div>
      )}

      {/* Damping factor */}
      <div>
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-xs font-semibold text-ink-400 uppercase tracking-wider">Damping d</span>
          <span className="font-mono text-sm text-amber-400 tabular-nums">{dampingFactor.toFixed(2)}</span>
        </div>
        <input
          type="range" min="0" max="1" step="0.01"
          value={dampingFactor}
          onChange={e => onDampingChange(parseFloat(e.target.value))}
          className="slider"
        />
      </div>

      {/* Animation speed */}
      <div>
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-xs font-semibold text-ink-400 uppercase tracking-wider">Speed</span>
          <span className="font-mono text-sm text-ink-300 tabular-nums">{animationSpeed}ms</span>
        </div>
        <input
          type="range" min="100" max="2000" step="100"
          value={animationSpeed}
          onChange={e => onSpeedChange(parseInt(e.target.value))}
          className="slider"
        />
      </div>

      {/* Playback buttons */}
      <div className="flex gap-1.5">
        <button
          onClick={isPlaying ? onPause : onPlay}
          disabled={converged}
          className="flex-1 text-sm font-medium py-2 rounded border transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
          style={{
            background: (!isPlaying && !converged) ? 'rgba(200,150,58,0.1)' : 'transparent',
            borderColor: (!isPlaying && !converged) ? 'var(--amber-400)' : 'var(--ink-600)',
            color: (!isPlaying && !converged) ? 'var(--amber-400)' : 'var(--ink-300)',
          }}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          onClick={onStep}
          disabled={converged || isPlaying}
          title="Advance one iteration"
          className="text-sm px-3 py-2 rounded border border-ink-600 text-ink-300 hover:text-ink-100 hover:border-ink-400 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
        >
          ⏭
        </button>
        <button
          onClick={onReset}
          title="Reset to iteration 0"
          className="text-sm px-3 py-2 rounded border border-ink-600 text-ink-300 hover:text-ink-100 hover:border-ink-400 transition-colors"
        >
          ↺
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1">Iteration</div>
          <div className="font-mono text-3xl text-ink-100 tabular-nums leading-none">{iteration}</div>
        </div>
        {lastDelta !== null && (
          <div className="text-right">
            <div className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1">L2 Δ</div>
            <div className="font-mono text-sm text-jade-400 tabular-nums">{lastDelta.toExponential(2)}</div>
          </div>
        )}
      </div>

      {converged && (
        <div className="text-sm font-medium text-jade-400">
          ✓ Converged
        </div>
      )}

    </div>
  );
}
