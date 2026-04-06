import type { PageRankState } from '../types';

interface Props {
  prState: PageRankState | null;
  nodes: { id: string; label: string }[];
  dampingFactor: number;
  epsilon: number;
  selectedNodeId?: string | null;
}

export default function MathExplainer({ prState, nodes, dampingFactor, epsilon, selectedNodeId }: Props) {
  const n = nodes.length;

  if (n === 0) {
    return <p className="text-sm text-ink-500">Add nodes to see the explanation.</p>;
  }

  const nodeLabels = new Map(nodes.map(nd => [nd.id, nd.label]));

  const topIdx = prState
    ? prState.rankVector.indexOf(Math.max(...prState.rankVector))
    : -1;
  const topLabel = topIdx >= 0 ? (nodes[topIdx]?.label ?? '?') : '?';
  const topRank = prState ? (prState.rankVector[topIdx]?.toFixed(4) ?? '—') : '—';
  const lastDelta = prState?.deltaHistory.at(-1);

  return (
    <div className="space-y-4 text-sm text-ink-200 max-w-2xl">
      {/* Setup block */}
      <div>
        <span className="inline-block bg-ink-700/60 text-amber-400 border border-ink-600 text-xs font-semibold px-2 py-0.5 rounded mb-2">
          Setup
        </span>
        <p>
          This graph has <strong className="text-gray-200">{n} pages</strong>.
          We start with a uniform rank vector —
          every page gets <code className="bg-ink-800 px-1.5 rounded text-amber-300 font-mono">r₀ = 1/{n} ≈ {(1/n).toFixed(3)}</code>.
          Think of a random web surfer equally likely to be on any page.
        </p>
      </div>

      {/* Google matrix block */}
      <div>
        <span className="inline-block bg-ink-700/60 text-amber-400 border border-ink-600 text-xs font-semibold px-2 py-0.5 rounded mb-2">
          Google Matrix
        </span>
        <p>
          We build{' '}
          <code className="bg-ink-800 px-1.5 rounded text-amber-300 font-mono">
            G = {dampingFactor}·M + {(1-dampingFactor).toFixed(2)}·(1/{n})·E
          </code>
          . The damping factor{' '}
          <strong className="text-gray-200">d = {dampingFactor}</strong> means the surfer follows a
          link <strong className="text-gray-200">{(dampingFactor*100).toFixed(0)}%</strong> of the time, and teleports{' '}
          <strong className="text-gray-200">{((1-dampingFactor)*100).toFixed(0)}%</strong> of the time.
          This guarantees convergence for any graph structure.
        </p>
      </div>

      {/* Current iteration block */}
      {prState && prState.iteration > 0 && (
        <div>
          <span className="inline-block bg-ink-700/60 text-jade-400 border border-ink-600 text-xs font-semibold px-2 py-0.5 rounded mb-2">
            Iteration {prState.iteration} ← current
          </span>
          <p>
            After computing{' '}
            <code className="bg-ink-800 px-1.5 rounded text-amber-300 font-mono">r{prState.iteration} = G · r{prState.iteration - 1}</code>,
            node <strong className="text-gray-200">{topLabel}</strong> has the highest rank{' '}
            <strong className="text-gray-200">({topRank})</strong>.{' '}
            {lastDelta !== undefined && (
              <>
                The L2 delta is{' '}
                <code className="bg-ink-800 px-1.5 rounded text-amber-300 font-mono">{lastDelta.toExponential(2)}</code>
                {prState.converged
                  ? <> — below ε = {epsilon.toExponential(0)}, so we&apos;ve <strong className="text-green-400">converged</strong>.</>
                  : <> — still above ε = {epsilon.toExponential(0)}, so we keep iterating.</>
                }
              </>
            )}
          </p>
        </div>
      )}

      {/* Convergence block */}
      {prState?.converged && (
        <div>
          <span className="inline-block bg-ink-700/60 text-jade-400 border border-ink-600 text-xs font-semibold px-2 py-0.5 rounded mb-2">
            Converged after {prState.iteration} iterations
          </span>
          <p>
            The rank vector is the <strong className="text-gray-200">dominant eigenvector</strong> of G.
            Node <strong className="text-gray-200">{topLabel}</strong> is the most important page because
            it receives the most rank from its highest-ranked inbound links.
          </p>
        </div>
      )}

      {/* Selected node breakdown (Rank Flow mode) */}
      {selectedNodeId && prState && (
        <div>
          <span className="inline-block bg-ink-700/60 text-ink-200 border border-ink-600 text-xs font-semibold px-2 py-0.5 rounded mb-2">
            Inspecting {nodeLabels.get(selectedNodeId)}
          </span>
          <p>
            Incoming rank contributions to node{' '}
            <strong className="text-gray-200">{nodeLabels.get(selectedNodeId)}</strong> come from
            pages that link to it, weighted by their own rank divided by their out-degree.
            The total received is its current rank:{' '}
            <code className="bg-ink-800 px-1.5 rounded text-amber-300 font-mono">
              {prState.rankVector[nodes.findIndex(nd => nd.id === selectedNodeId)]?.toFixed(4) ?? '—'}
            </code>
          </p>
        </div>
      )}
    </div>
  );
}
