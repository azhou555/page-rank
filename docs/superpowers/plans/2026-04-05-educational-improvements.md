# Educational Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add three ambient educational layers to the PageRank Visualizer: a PageRank 101 intro panel, mode hints in the top bar, and callout toasts for algorithmic events.

**Architecture:** Three new components (`PageRank101Panel`, `ModeHintBar`, `CalloutToast`) plus wiring in `App.tsx` and `TopBar.tsx`. No changes to core math. No new tests (consistent with existing test scope which only covers `core/`).

**Tech Stack:** React 18, TypeScript, Tailwind CSS v3 (existing project)

---

## File Map

| File | Change |
|---|---|
| `src/components/PageRank101Panel.tsx` | CREATE: four-section intro panel content |
| `src/components/ModeHintBar.tsx` | CREATE: mode-aware hint line with auto-fade |
| `src/components/CalloutToast.tsx` | CREATE: dismissable toast component |
| `src/components/TopBar.tsx` | MODIFY: add `ModeHintBar` below mode toggles; change outer div to `flex-col` |
| `src/App.tsx` | MODIFY: add PageRank101Panel drawer, callout queue state, trigger logic, render CalloutToast |

---

## Task 1: PageRank101Panel component

**Files:**
- Create: `src/components/PageRank101Panel.tsx`

- [ ] **Step 1: Create the component**

```tsx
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
```

- [ ] **Step 2: Verify it renders (add to App.tsx temporarily and check dev server)**

```bash
npm run dev
```

Open the app and confirm the panel would render correctly. Then remove the temporary import — Task 4 handles the real wiring.

- [ ] **Step 3: Commit**

```bash
git add src/components/PageRank101Panel.tsx
git commit -m "feat: add PageRank101Panel intro content component"
```

---

## Task 2: ModeHintBar component

**Files:**
- Create: `src/components/ModeHintBar.tsx`
- Modify: `src/components/TopBar.tsx`

- [ ] **Step 1: Create ModeHintBar**

```tsx
// src/components/ModeHintBar.tsx
import { useState, useEffect } from 'react';
import type { InteractionMode } from '../types';

const HINTS: Record<InteractionMode, string> = {
  edit:     'Click canvas to add a node · Shift+click a node then another to add an edge · Select + Delete to remove',
  surfer:   'Watch the green bar catch up to blue — when they match, you\'re seeing PageRank as a stationary distribution',
  rankflow: 'Click any node to see how much rank each incoming neighbor is contributing to it',
};

interface Props {
  mode: InteractionMode;
}

export default function ModeHintBar({ mode }: Props) {
  const [visible, setVisible] = useState(true);

  // Reset visibility and start 45s fade timer whenever mode changes
  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 45_000);
    return () => clearTimeout(timer);
  }, [mode]);

  return (
    <div
      className="text-xs text-gray-500 px-4 py-1 border-b border-gray-800 bg-gray-900 transition-opacity duration-1000"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {HINTS[mode]}
    </div>
  );
}
```

- [ ] **Step 2: Integrate into TopBar**

Replace the existing `TopBar.tsx` with this version that adds `ModeHintBar` below the top row:

```tsx
// src/components/TopBar.tsx
import type { InteractionMode } from '../types';
import type { SampleGraph } from '../examples/sampleGraphs';
import ModeHintBar from './ModeHintBar';

interface Props {
  mode: InteractionMode;
  onModeChange: (m: InteractionMode) => void;
  sampleGraphs: SampleGraph[];
  onLoadGraph: (g: SampleGraph) => void;
}

const MODES: { id: InteractionMode; label: string; title: string }[] = [
  { id: 'edit',     label: 'Edit',   title: 'Add/remove nodes and edges' },
  { id: 'surfer',   label: 'Surfer', title: 'Watch a random surfer traverse the graph' },
  { id: 'rankflow', label: 'Flow',   title: 'Click a node to see incoming rank flow' },
];

export default function TopBar({ mode, onModeChange, sampleGraphs, onLoadGraph }: Props) {
  return (
    <div className="flex-shrink-0">
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center gap-3">
        <span className="font-semibold text-sm mr-2">
          <span className="text-blue-400">PageRank</span> Visualizer
        </span>

        {/* Mode toggle */}
        <div className="flex rounded-md border border-gray-700 overflow-hidden">
          {MODES.map(m => (
            <button
              key={m.id}
              title={m.title}
              onClick={() => onModeChange(m.id)}
              className={`text-xs px-3 py-1 transition-colors ${
                mode === m.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Sample graphs */}
        <div className="ml-auto flex gap-2">
          {sampleGraphs.map(g => (
            <button
              key={g.name}
              onClick={() => onLoadGraph(g)}
              className="text-xs px-2.5 py-1 rounded border border-gray-700 hover:border-blue-500 text-gray-400 hover:text-gray-200 transition-colors"
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>
      <ModeHintBar mode={mode} />
    </div>
  );
}
```

- [ ] **Step 3: Verify in browser**

```bash
npm run dev
```

Confirm: hint text appears below mode toggles, changes when switching modes, fades after 45 seconds.

- [ ] **Step 4: Commit**

```bash
git add src/components/ModeHintBar.tsx src/components/TopBar.tsx
git commit -m "feat: add ModeHintBar with 45s auto-fade below mode toggles"
```

---

## Task 3: CalloutToast component

**Files:**
- Create: `src/components/CalloutToast.tsx`

- [ ] **Step 1: Create the CalloutToast component**

```tsx
// src/components/CalloutToast.tsx
import { useState, useEffect } from 'react';

export interface Callout {
  id: string;
  title: string;
  message: string;
  accentColor: string; // Tailwind border-color class, e.g. 'border-blue-400'
}

interface Props {
  callout: Callout | null;
  onDismiss: () => void;
}

export default function CalloutToast({ callout, onDismiss }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!callout) { setVisible(false); return; }
    // Trigger slide-in
    const showTimer = setTimeout(() => setVisible(true), 10);
    // Auto-dismiss after 8s
    const hideTimer = setTimeout(() => onDismiss(), 8_000);
    return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
  }, [callout?.id]); // re-run when callout id changes

  if (!callout) return null;

  return (
    <div
      className={`fixed bottom-4 left-4 max-w-sm bg-gray-900 border ${callout.accentColor} border-l-4 border-r border-t border-b rounded-md shadow-lg p-3 transition-transform duration-300 z-50`}
      style={{ transform: visible ? 'translateX(0)' : 'translateX(-110%)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-gray-100 mb-0.5">{callout.title}</div>
          <div className="text-xs text-gray-400 leading-relaxed">{callout.message}</div>
        </div>
        <button
          onClick={onDismiss}
          className="text-gray-600 hover:text-gray-300 text-sm flex-shrink-0 mt-0.5 transition-colors"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/CalloutToast.tsx
git commit -m "feat: add CalloutToast component for teachable moment notifications"
```

---

## Task 4: Wire everything into App.tsx

**Files:**
- Modify: `src/App.tsx`

This is the integration task. It adds:
1. The PageRank 101 bottom drawer (open by default)
2. Callout queue state + trigger logic
3. `CalloutToast` rendered at the bottom of the tree

- [ ] **Step 1: Add imports at top of App.tsx**

After the existing imports, add:

```tsx
import PageRank101Panel from './components/PageRank101Panel';
import CalloutToast, { type Callout } from './components/CalloutToast';
import { hasDanglingNodes } from './core/graph';
```

- [ ] **Step 2: Add callout state inside the App component (after existing useState declarations)**

```tsx
const [firedCallouts, setFiredCallouts] = useState<Set<string>>(new Set());
const [calloutQueue, setCalloutQueue] = useState<Callout[]>([]);

const activeCallout = calloutQueue[0] ?? null;

function enqueueCallout(c: Callout) {
  setCalloutQueue(prev => {
    if (prev.length >= 3) return prev; // max queue depth 3
    return [...prev, c];
  });
}

function dismissCallout() {
  setCalloutQueue(prev => prev.slice(1));
}

function fire(id: string, title: string, message: string, accentColor: string) {
  if (firedCallouts.has(id)) return;
  setFiredCallouts(prev => new Set(prev).add(id));
  enqueueCallout({ id, title, message, accentColor });
}
```

- [ ] **Step 3: Add trigger useEffects (after existing useEffects in App component)**

```tsx
// Converged
useEffect(() => {
  if (pageRank.prState?.converged) {
    fire(
      'converged',
      'Converged!',
      'The rank vector is now the stationary distribution of the random surfer. No matter how many more steps you run, the values won\'t change.',
      'border-green-400'
    );
  }
}, [pageRank.prState?.converged]);

// Dominant node (≥50% rank)
useEffect(() => {
  const rv = pageRank.prState?.rankVector;
  if (!rv || rv.length === 0) return;
  const maxRank = Math.max(...rv);
  if (maxRank >= 0.5) {
    const idx = rv.indexOf(maxRank);
    const label = graph.nodes[idx]?.label ?? `Node ${idx}`;
    const pct = Math.round(maxRank * 100);
    fire(
      'dominant-node',
      'Rank dominance',
      `${label} holds ${pct}% of all rank. It has many high-ranked pages linking to it — or it's the only page being linked to.`,
      'border-yellow-400'
    );
  }
}, [pageRank.prState?.rankVector]);

// Dangling node
useEffect(() => {
  const nodeIds = graph.nodes.map(n => n.id);
  if (nodeIds.length === 0) return;
  if (hasDanglingNodes(graph.nodes.length, graph.edges, nodeIds)) {
    // Find the first dangling node
    const hasOut = new Set(graph.edges.map(e => e.source));
    const dangling = graph.nodes.find(n => !hasOut.has(n.id));
    const label = dangling?.label ?? 'A node';
    fire(
      'dangling-node',
      'Dangling node',
      `${label} has no outgoing links. Without the teleportation fix (the damping factor), rank would pool here permanently and never flow outward.`,
      'border-orange-400'
    );
  }
}, [graph.edges, graph.nodes]);

// Surfer convergence at 200 steps
useEffect(() => {
  if (mode === 'surfer' && surferState.stepCount >= 200) {
    fire(
      'surfer-convergence',
      'Empirical convergence',
      'After 200 random steps, the visit frequency (green) is converging to the theoretical PageRank (blue). This is what it means to be a stationary distribution.',
      'border-purple-400'
    );
  }
}, [surferState.stepCount, mode]);

// Damping = 0
useEffect(() => {
  if (config.dampingFactor === 0) {
    fire(
      'damping-zero',
      'Damping = 0',
      'All teleportation, no link-following. Every page gets equal rank regardless of graph structure — the topology is completely ignored.',
      'border-blue-400'
    );
  }
}, [config.dampingFactor]);

// Damping = 1
useEffect(() => {
  if (config.dampingFactor === 1) {
    fire(
      'damping-one',
      'Damping = 1',
      'No teleportation. On graphs with dangling nodes or disconnected components, rank can pool and the algorithm may not converge.',
      'border-red-400'
    );
  }
}, [config.dampingFactor]);
```

- [ ] **Step 4: Add PageRank101Panel drawer and CalloutToast to the render output**

In the JSX, find the bottom collapsible panels section and add the 101 panel first (before Matrix View). Also add `CalloutToast` just before the closing `</div>`:

```tsx
      <div className="flex-shrink-0">
        <CollapsiblePanel title="PageRank 101" subtitle="What is PageRank and why does it work?" defaultOpen={true}>
          <PageRank101Panel />
        </CollapsiblePanel>
        <CollapsiblePanel title="Matrix View" subtitle="Adjacency · Transition · Google">
          <MatrixView
            labels={nodeLabels}
            adjacencyMatrix={adjacencyMatrix}
            transitionMatrix={pageRank.prState?.transitionMatrix ?? []}
            googleMatrix={pageRank.prState?.googleMatrix ?? []}
            dampingFactor={config.dampingFactor}
          />
        </CollapsiblePanel>
        <CollapsiblePanel
          title="Math Explainer"
          subtitle={pageRank.prState ? `Iteration ${pageRank.prState.iteration}` : 'Not started'}
        >
          <MathExplainer
            prState={pageRank.prState}
            nodes={graph.nodes}
            dampingFactor={config.dampingFactor}
            epsilon={config.epsilon}
            selectedNodeId={selectedNodeId}
          />
        </CollapsiblePanel>
      </div>

      <CalloutToast callout={activeCallout} onDismiss={dismissCallout} />
```

- [ ] **Step 5: Check that `surferState.stepCount` is exposed from useSurferMode**

Read `src/modes/useSurferMode.ts` and check if `stepCount` is returned. If not, add it:

```ts
// In useSurferMode.ts, in the returned object:
return { surferState, visitFrequency, reset };
// Change to:
return { surferState: { ...surferState, stepCount }, visitFrequency, reset };
```

Or if `stepCount` is already tracked internally, expose it in the return value. The exact change depends on what the hook currently returns.

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npm run build
```

Expected: no errors. Fix any type errors before committing.

- [ ] **Step 7: Manual smoke test in browser**

```bash
npm run dev
```

Check:
- PageRank 101 panel is open by default at the bottom
- All four sections render with correct text and colors
- Mode hint changes when switching Edit/Surfer/Flow
- Mode hint fades after 45s (or test with a shortened timer temporarily)
- Convergence toast appears after running PageRank to completion
- Toast auto-dismisses after 8s
- Toast ✕ button dismisses immediately
- Dangling node toast fires when loading "Dangling Node" sample graph

- [ ] **Step 8: Commit**

```bash
git add src/App.tsx src/modes/useSurferMode.ts
git commit -m "feat: wire PageRank101Panel, ModeHintBar, and CalloutToast into App"
```

---

## Task 5: Security review and deployment preparation

**Files:**
- Read: `src/App.tsx`, `src/components/CalloutToast.tsx`, `src/components/PageRank101Panel.tsx`
- Read: `vercel.json` (if it exists)
- Possibly modify: `vercel.json`, `index.html`

- [ ] **Step 1: Check for XSS vectors**

Review all places where user-controlled data (node labels) is inserted into the DOM. In `CalloutToast`, node labels appear in the `message` prop — verify this is rendered as React text (not `dangerouslySetInnerHTML`). If the component uses `.innerHTML`, switch to JSX text rendering.

Look for any `dangerouslySetInnerHTML` usage in the codebase:

```bash
grep -r "dangerouslySetInnerHTML" src/
```

Expected: no matches. If any are found, verify the input is sanitized or replace with safe JSX rendering.

- [ ] **Step 2: Check Content Security Policy**

Read `index.html`. Add a CSP meta tag if not present:

```html
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'">
```

Note: `unsafe-inline` is needed for Tailwind's runtime styles in dev. For production with Vite, inline styles come from CSS files so this can be tightened. Start with the above and adjust if styles break.

- [ ] **Step 3: Review vercel.json for security headers**

Read the existing `vercel.json`. If it doesn't already have security headers, add them:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
      ]
    }
  ]
}
```

Merge with any existing content — do not overwrite the whole file without reading it first.

- [ ] **Step 4: Verify build output is clean**

```bash
npm run build
```

Expected: successful build. Note any warnings about chunk sizes (the D3+Recharts bundle warning is pre-existing and advisory — not a blocker for deployment).

- [ ] **Step 5: Check for secrets or sensitive files**

```bash
git status
```

Confirm no `.env` files, API keys, or credentials are staged. The app is fully client-side with no secrets — this should be a no-op check.

- [ ] **Step 6: Commit security headers**

```bash
git add vercel.json index.html
git commit -m "security: add CSP meta tag and Vercel security headers"
```

- [ ] **Step 7: Deploy to Vercel**

If Vercel CLI is installed:

```bash
npx vercel --prod
```

Or push to the connected git branch and let Vercel CI deploy automatically.

After deploy: open the production URL and run the same smoke test from Task 4 Step 7.
