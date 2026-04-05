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
    return <div className="text-xs text-gray-600 py-2">Add nodes to see ranks</div>;
  }

  const sorted = nodes
    .map((n, i) => ({ node: n, rank: rankVector?.[i] ?? 1 / nodes.length }))
    .sort((a, b) => b.rank - a.rank);

  const maxRank = sorted[0]?.rank ?? 1;

  return (
    <div>
      <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
        PageRank{rankVector ? ` — iter ${iteration}` : ' — initializing'}
      </div>
      <div className="space-y-1.5">
        {sorted.map(({ node, rank }) => {
          const color = nodeColor(node.id);
          const barWidth = maxRank > 0 ? (rank / maxRank) * 100 : 0;
          const delta = whatIfDeltas?.[node.id];
          const freq = visitFrequency?.[node.id];

          return (
            <div key={node.id} className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded-full flex-shrink-0" style={{ background: color }} />
              <div className="text-xs text-gray-400 w-5">{node.label}</div>
              <div className="flex-1 relative h-1.5 bg-gray-800 rounded-full overflow-visible">
                {/* Visit frequency bar (surfer mode) */}
                {freq !== undefined && (
                  <div
                    className="absolute top-0 h-full rounded-full opacity-50"
                    style={{
                      width: `${(freq / (maxRank || 1)) * 100}%`,
                      background: '#4ade80',
                    }}
                  />
                )}
                {/* Main rank bar */}
                <div
                  className="h-full rounded-full transition-all duration-400"
                  style={{ width: `${barWidth}%`, background: color, opacity: 0.85 }}
                />
                {/* What-if delta indicator */}
                {delta !== undefined && Math.abs(delta) > 0.001 && (
                  <span
                    className={`absolute -top-3.5 text-[9px] font-medium ${delta > 0 ? 'text-green-400' : 'text-red-400'}`}
                    style={{ left: `${barWidth}%` }}
                  >
                    {delta > 0 ? `+${delta.toFixed(3)}` : delta.toFixed(3)}
                  </span>
                )}
              </div>
              <div className="text-xs w-10 text-right tabular-nums" style={{ color }}>
                {rank.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
