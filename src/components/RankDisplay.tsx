import type { GraphNode } from '../types';

interface Props {
  nodes: GraphNode[];
  rankVector: number[] | null;
  nodeColor: (id: string) => string;
  iteration: number;
  visitFrequency?: Record<string, number>;
  whatIfDeltas?: Record<string, number>;
}

export default function RankDisplay({ nodes, rankVector, nodeColor, iteration, visitFrequency, whatIfDeltas }: Props) {
  if (nodes.length === 0) {
    return (
      <div className="text-sm text-ink-500 py-4">
        Click canvas to add a node
      </div>
    );
  }

  const sorted = nodes
    .map((n, i) => ({ node: n, rank: rankVector?.[i] ?? 1 / nodes.length }))
    .sort((a, b) => b.rank - a.rank);

  const maxRank = sorted[0]?.rank ?? 1;
  const topId = sorted[0]?.node.id;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-ink-400 uppercase tracking-wider">PageRank</span>
        {rankVector && (
          <span className="font-mono text-xs text-amber-600 tabular-nums">iter {iteration}</span>
        )}
      </div>

      <div className="space-y-3">
        {sorted.map(({ node, rank }) => {
          const color = nodeColor(node.id);
          const barWidth = maxRank > 0 ? (rank / maxRank) * 100 : 0;
          const delta = whatIfDeltas?.[node.id];
          const freq = visitFrequency?.[node.id];
          const isTop = node.id === topId;

          return (
            <div key={node.id} className="flex items-center gap-2">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: color }}
              />
              <div className="text-sm font-medium text-ink-300 w-5 flex-shrink-0">
                {node.label}
              </div>
              <div className="flex-1 relative h-2 rounded-sm overflow-visible" style={{ background: 'var(--ink-700)' }}>
                {/* Visit frequency bar (surfer mode) */}
                {freq !== undefined && (
                  <div
                    className="absolute top-0 h-full rounded-sm opacity-50 transition-all duration-300"
                    style={{
                      width: `${(freq / (maxRank || 1)) * 100}%`,
                      background: 'var(--jade-400)',
                    }}
                  />
                )}
                {/* Main rank bar */}
                <div
                  className="h-full rounded-sm transition-all duration-400"
                  style={{
                    width: `${barWidth}%`,
                    background: color,
                    opacity: 0.85,
                    boxShadow: isTop ? `0 0 8px ${color}50` : 'none',
                  }}
                />
                {/* What-if delta indicator */}
                {delta !== undefined && Math.abs(delta) > 0.001 && (
                  <span
                    className={`absolute -top-4 font-mono text-[10px] ${delta > 0 ? 'text-jade-400' : 'text-red-400'}`}
                    style={{ left: `${barWidth}%` }}
                  >
                    {delta > 0 ? `+${delta.toFixed(3)}` : delta.toFixed(3)}
                  </span>
                )}
              </div>
              <div
                className="font-mono text-xs w-12 text-right tabular-nums flex-shrink-0"
                style={{ color: isTop ? 'var(--amber-400)' : 'var(--ink-300)' }}
              >
                {rank.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
