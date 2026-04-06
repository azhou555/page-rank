import { LineChart, Line, ReferenceLine, ResponsiveContainer, Tooltip } from 'recharts';

interface Props {
  deltaHistory: number[];
  epsilon: number;
  converged: boolean;
}

export default function ConvergenceSpark({ deltaHistory, epsilon, converged }: Props) {
  if (deltaHistory.length === 0) return null;

  const data = deltaHistory.map((d, i) => ({ i: i + 1, delta: d }));

  return (
    <div className="mt-4 pt-4 border-t border-ink-700">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-semibold text-ink-500 uppercase tracking-wider">Δ per iteration</span>
        {converged && (
          <span className="text-xs text-jade-400 font-medium">✓ stable</span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={52}>
        <LineChart data={data} margin={{ top: 2, right: 2, bottom: 0, left: 0 }}>
          <Line
            type="monotone"
            dataKey="delta"
            stroke="#c8963a"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
          <ReferenceLine y={epsilon} stroke="#3cc97a" strokeDasharray="3 3" strokeWidth={1} />
          <Tooltip
            contentStyle={{
              background: '#0c1220',
              border: '1px solid #1e3050',
              fontSize: 11,
              padding: '3px 8px',
              fontFamily: '"JetBrains Mono", monospace',
              color: '#c8d4e4',
            }}
            formatter={(v: number) => [v.toExponential(2), 'Δ']}
            labelFormatter={(i: number) => `iter ${i}`}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex justify-between mt-1">
        <span className="font-mono text-xs text-ink-500">iter 1</span>
        <span className="font-mono text-xs text-ink-500">ε = {epsilon.toExponential(0)}</span>
      </div>
    </div>
  );
}
