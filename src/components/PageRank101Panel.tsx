const SECTIONS = [
  {
    tag: '01',
    label: 'The Idea',
    color: '#c8963a',
    body: `Before search engines could rank pages automatically, humans curated "good websites" directories. That didn't scale. PageRank's breakthrough: treat the structure of the web itself as a quality signal. A link from a trusted page is a vote of confidence — and trusted pages are the ones that receive votes from other trusted pages.`,
  },
  {
    tag: '02',
    label: 'The Web Analogy',
    color: '#3cc97a',
    body: `Each node in this graph is a web page. Each directed edge is a hyperlink. Rank flows outward: when a high-ranked page links to you, it shares some of its rank. A page linked by many high-ranked pages becomes high-ranked itself — the circular definition that linear algebra resolves.`,
  },
  {
    tag: '03',
    label: 'The Random Surfer',
    color: '#a080d8',
    body: `Imagine a person clicking links at random, forever. With probability d (the damping factor), they follow a random outgoing link. With probability 1−d, they teleport to a completely random page. PageRank is the fraction of time this surfer spends on each page in the long run — its stationary distribution.`,
  },
  {
    tag: '04',
    label: 'The Math',
    color: '#6090c8',
    body: `The rank vector r satisfies r = G·r, where G is the Google Matrix shown in the Matrix View panel. Finding r means finding the eigenvector of G with eigenvalue 1. Power iteration does this efficiently: start with a uniform guess and repeatedly multiply by G until values stop changing — every step you see in this app.`,
  },
];

export default function PageRank101Panel() {
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-5">
      {SECTIONS.map(s => (
        <div key={s.tag} className="flex gap-3">
          <div
            className="font-mono text-xs mt-0.5 flex-shrink-0 select-none opacity-60"
            style={{ color: s.color }}
          >
            {s.tag}
          </div>
          <div>
            <div
              className="text-xs font-semibold uppercase tracking-wider mb-2"
              style={{ color: s.color }}
            >
              {s.label}
            </div>
            <p className="text-sm text-ink-200 leading-relaxed">{s.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
