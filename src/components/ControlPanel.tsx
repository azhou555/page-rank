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
    <div className="px-3 py-3 border-t border-gray-800 space-y-3">
      {showDanglingWarning && (
        <div className="text-[10px] text-yellow-400 bg-yellow-900/30 border border-yellow-800 rounded px-2 py-1">
          Graph may not converge — dangling nodes detected
        </div>
      )}

      {/* Damping factor */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Damping d</span>
          <span className="text-blue-400 tabular-nums">{dampingFactor.toFixed(2)}</span>
        </div>
        <input
          type="range" min="0" max="1" step="0.01"
          value={dampingFactor}
          onChange={e => onDampingChange(parseFloat(e.target.value))}
          className="w-full accent-blue-500 h-1"
        />
      </div>

      {/* Animation speed */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Speed</span>
          <span className="text-gray-400 tabular-nums">{animationSpeed}ms</span>
        </div>
        <input
          type="range" min="100" max="2000" step="100"
          value={animationSpeed}
          onChange={e => onSpeedChange(parseInt(e.target.value))}
          className="w-full accent-blue-500 h-1"
        />
      </div>

      {/* Playback buttons */}
      <div className="flex gap-1.5">
        <button
          onClick={isPlaying ? onPause : onPlay}
          disabled={converged}
          className="flex-1 py-1.5 rounded text-xs font-medium bg-blue-700 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          onClick={onStep}
          disabled={converged || isPlaying}
          className="px-3 py-1.5 rounded text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed border border-gray-700 transition-colors"
          title="Advance one iteration"
        >
          ⏭
        </button>
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors"
          title="Reset to iteration 0"
        >
          ↺
        </button>
      </div>

      {/* Stats */}
      <div className="flex justify-between text-[11px]">
        <div>
          <div className="text-gray-500">Iteration</div>
          <div className="text-blue-400 font-semibold tabular-nums">{iteration}</div>
        </div>
        {lastDelta !== null && (
          <div className="text-right">
            <div className="text-gray-500">L2 delta</div>
            <div className="text-green-400 tabular-nums">{lastDelta.toExponential(2)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
