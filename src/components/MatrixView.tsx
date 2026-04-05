interface MatrixTableProps {
  title: string;
  formula: string;
  matrix: number[][];
  labels: string[];
}

function MatrixTable({ title, formula, matrix, labels }: MatrixTableProps) {
  const maxVal = Math.max(...matrix.flat(), 0.001);

  function cellStyle(val: number): React.CSSProperties {
    const intensity = val / maxVal;
    return {
      background: `rgba(88,166,255,${intensity * 0.35})`,
      color: intensity > 0.6 ? '#93c5fd' : intensity > 0.2 ? '#c9d1d9' : '#6b7280',
      fontWeight: intensity > 0.6 ? 600 : 400,
    };
  }

  return (
    <div className="flex-shrink-0">
      <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 font-semibold">{title}</div>
      <div className="overflow-x-auto">
        <table className="border-collapse text-[10px] tabular-nums">
          <thead>
            <tr>
              <td className="w-5" />
              {labels.map(l => (
                <td key={l} className="w-8 h-5 text-center text-gray-600 font-medium">{l}</td>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <td className="text-gray-600 font-medium pr-1 text-right">{labels[i]}</td>
                {row.map((val, j) => (
                  <td
                    key={j}
                    className="w-8 h-6 text-center border border-gray-800"
                    style={cellStyle(val)}
                  >
                    {val.toFixed(2)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-[9px] text-gray-600 mt-1 italic">{formula}</div>
    </div>
  );
}

interface Props {
  labels: string[];
  adjacencyMatrix: number[][];
  transitionMatrix: number[][];
  googleMatrix: number[][];
  dampingFactor: number;
}

export default function MatrixView({ labels, adjacencyMatrix, transitionMatrix, googleMatrix, dampingFactor }: Props) {
  const n = labels.length;
  if (n === 0) return <div className="text-xs text-gray-600">Add nodes to see matrices</div>;

  return (
    <div className="flex gap-6 overflow-x-auto pb-1">
      <MatrixTable
        title="Adjacency (A)"
        formula="A[i][j] = 1 if j → i"
        matrix={adjacencyMatrix}
        labels={labels}
      />
      <MatrixTable
        title="Transition (M)"
        formula="M[i][j] = 1 / outDegree(j)"
        matrix={transitionMatrix}
        labels={labels}
      />
      <MatrixTable
        title={`Google (G) — d=${dampingFactor.toFixed(2)}`}
        formula={`G = ${dampingFactor.toFixed(2)}·M + ${(1 - dampingFactor).toFixed(2)}·(1/${n})·E`}
        matrix={googleMatrix}
        labels={labels}
      />
    </div>
  );
}
