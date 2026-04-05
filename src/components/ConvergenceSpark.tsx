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
    <div className="mt-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-500">Convergence</span>
        {converged && (
          <span className="text-[10px] bg-green-900/50 text-green-400 border border-green-800 px-1.5 py-0.5 rounded">
            Converged
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={60}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <Line
            type="monotone"
            dataKey="delta"
            stroke="#60a5fa"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
          <ReferenceLine y={epsilon} stroke="#4ade80" strokeDasharray="4 3" strokeWidth={1} />
          <Tooltip
            contentStyle={{ background: '#1f2937', border: '1px solid #374151', fontSize: 10, padding: '2px 6px' }}
            formatter={(v: number) => [v.toExponential(2), 'Δ']}
            labelFormatter={(i: number) => `Iteration ${i}`}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex justify-between mt-0.5">
        <span className="text-[9px] text-gray-600">iter 1</span>
        <span className="text-[9px] text-gray-600">ε = {epsilon.toExponential(0)}</span>
      </div>
    </div>
  );
}
