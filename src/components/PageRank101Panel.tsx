// src/components/PageRank101Panel.tsx
export default function PageRank101Panel() {
  return (
    <div className="grid grid-cols-2 gap-4 text-sm leading-relaxed">

      <div>
        <div className="text-blue-400 font-semibold mb-1">📖 The Idea</div>
        <p className="text-gray-400">
          Before search engines could rank pages automatically, humans curated "good websites"
          directories. That didn't scale. PageRank's breakthrough: treat the structure of the web
          itself as a quality signal. A link from a trusted page is a vote of confidence — and
          trusted pages are the ones that receive votes from other trusted pages.
        </p>
      </div>

      <div>
        <div className="text-green-400 font-semibold mb-1">🌐 The Web Analogy</div>
        <p className="text-gray-400">
          Each node in this graph is a web page. Each directed edge is a hyperlink. Rank flows
          outward: when a high-ranked page links to you, it shares some of its rank. A page linked
          by many high-ranked pages becomes high-ranked itself — the circular definition that linear
          algebra resolves.
        </p>
      </div>

      <div>
        <div className="text-purple-400 font-semibold mb-1">🎲 The Random Surfer</div>
        <p className="text-gray-400">
          Imagine a person clicking links at random, forever. With probability{' '}
          <em>d</em> (the damping factor), they follow a random outgoing link. With probability{' '}
          <em>1−d</em>, they teleport to a completely random page. PageRank is the fraction of
          time this surfer spends on each page in the long run — its stationary distribution.
        </p>
      </div>

      <div>
        <div className="text-yellow-400 font-semibold mb-1">🔢 The Math</div>
        <p className="text-gray-400">
          The rank vector <strong className="text-gray-300">r</strong> satisfies{' '}
          <strong className="text-gray-300">r = G·r</strong>, where G is the Google Matrix shown
          in the Matrix View. Finding <strong className="text-gray-300">r</strong> means finding
          the eigenvector of G with eigenvalue 1. Power iteration does this efficiently: start with
          a uniform guess and repeatedly multiply by G until values stop changing — every iteration
          step you see in this app.
        </p>
      </div>

    </div>
  );
}
