# PageRank Visualizer — Educational Improvements Design Spec

**Date:** 2026-04-05
**Status:** Approved
**Purpose:** Make the PageRank Visualizer genuinely educational for a general audience. Users currently understand the app as an interactive tool but leave without understanding what PageRank is, why it matters, or how the algorithm works. This spec adds three ambient educational layers without disrupting the existing interactive experience.

---

## 1. Goals

- Give users who arrive cold an immediate answer to "what is this?"
- Help users understand what they're seeing in each interactive mode
- Surface teachable moments when interesting algorithmic events occur
- Keep everything ambient — no forced tutorials, no blocking flows

---

## 2. Scope

Three additive features, no changes to existing core logic or layout:

1. **PageRank 101 Panel** — new collapsible bottom drawer
2. **Mode Hints** — contextual one-line guidance below mode toggles
3. **Callout Moments** — toast notifications when algorithmically interesting events occur

---

## 3. Component Structure Changes

```
src/components/
  PageRank101Panel.tsx    ← NEW: four-section intro panel
  ModeHintBar.tsx         ← NEW: one-line contextual hint below TopBar mode toggles
  CalloutToast.tsx        ← NEW: dismissable toast for teachable moments
  TopBar.tsx              ← MODIFY: add ModeHintBar below mode toggles
  App.tsx                 ← MODIFY: wire callout state, pass to CalloutToast
```

---

## 4. PageRank 101 Panel

### 4.1 Placement

Third collapsible drawer at the bottom, to the left of Matrix View and Math Explainer. Rendered inside the existing `CollapsiblePanel` component. **Open by default** on first load (controlled by a `useState(true)` initial value — no localStorage persistence needed).

### 4.2 Content

Four sections in a 2×2 CSS grid layout:

**The Idea**
> Before search engines could rank pages automatically, humans curated "good websites" directories. That didn't scale. PageRank's breakthrough: treat the structure of the web itself as a quality signal. A link from a trusted page is a vote of confidence — and trusted pages are the ones that receive votes from other trusted pages.

**The Web Analogy**
> Each node in this graph is a web page. Each directed edge is a hyperlink. Rank flows outward: when a high-ranked page links to you, it shares some of its rank. A page linked by many high-ranked pages becomes high-ranked itself — the circular definition that linear algebra resolves.

**The Random Surfer**
> Imagine a person clicking links at random, forever. With probability *d* (the damping factor), they follow a random outgoing link. With probability *1−d*, they teleport to a completely random page. PageRank is the fraction of time this surfer spends on each page in the long run — its stationary distribution.

**The Math**
> The rank vector **r** satisfies **r = G·r**, where G is the Google Matrix shown in the Matrix View. Finding **r** means finding the eigenvector of G with eigenvalue 1. Power iteration does this efficiently: start with a uniform guess and repeatedly multiply by G until values stop changing. That's every iteration step you see in this app.

### 4.3 Styling

- 2×2 grid, each section has a colored icon/label (The Idea: blue, Web Analogy: green, Random Surfer: purple, The Math: yellow) matching the existing NODE_COLORS palette
- Body text in `text-gray-400` (`#8b949e`), section titles in `text-gray-100`
- Italic for mathematical variable names (*d*, *r*, **G**)
- No external links, no images

---

## 5. Mode Hint Bar

### 5.1 Placement

A single line of hint text rendered in `TopBar.tsx`, directly below the mode toggle buttons. Full width of the top bar. Text is `text-xs text-gray-500`, centered or left-aligned.

### 5.2 Content per Mode

| Mode | Hint text |
|---|---|
| `edit` | `Click canvas to add a node · Shift+click a node then another to add an edge · Select + Delete to remove` |
| `surfer` | `Watch the green bar catch up to blue — when they match, you're seeing PageRank as a stationary distribution` |
| `rankflow` | `Click any node to see how much rank each incoming neighbor is contributing to it` |

### 5.3 Auto-dismiss

The hint fades out (CSS opacity transition, 1s) after the user has been in the current mode for **45 seconds**. Timer resets on mode change. Implemented with `useEffect` + `setTimeout`. No localStorage — hint reappears on page reload.

---

## 6. Callout Moments (Toast Notifications)

### 6.1 Placement & Style

Fixed position: bottom-left of the viewport, `16px` from bottom and left edges. Single toast at a time (new callout replaces previous). Rounded card, dark background (`#161b22`), left border accent (color varies by type), dismissable via ✕ button. Auto-dismisses after **8 seconds**.

Width: `max-w-sm` (~384px). Animation: slide in from left (CSS transform + transition).

### 6.2 Triggers and Messages

Each trigger fires **at most once per session** (tracked in a `Set<string>` in App state). New triggers do not interrupt a visible toast — they queue and show when the current one dismisses (max queue depth: 3).

| ID | Trigger condition | Message |
|---|---|---|
| `converged` | `prState.converged` becomes true | **"Converged!"** The rank vector is now the stationary distribution of the random surfer. No matter how many more steps you run, the values won't change. |
| `dominant-node` | Any single node holds ≥ 50% of total rank | **"Rank dominance"** Node [X] holds [N]% of all rank. It has many high-ranked pages linking to it — or it's the only page being linked to. |
| `dangling-node` | A node with zero out-edges exists (detected via `hasDanglingNodes`) | **"Dangling node"** Node [X] has no outgoing links. Without the teleportation fix (the damping factor), rank would pool here permanently and never flow outward. |
| `surfer-convergence` | Surfer mode, step count reaches 200 | **"Empirical convergence"** After 200 random steps, the visit frequency (green) is converging to the theoretical PageRank (blue). This is what it means to be a stationary distribution. |
| `damping-zero` | Damping factor set to 0.0 | **"Damping = 0"** All teleportation, no link-following. Every page gets equal rank regardless of structure. The graph topology is completely ignored. |
| `damping-one` | Damping factor set to 1.0 | **"Damping = 1"** No teleportation. On graphs with dangling nodes or disconnected components, rank can pool and the algorithm may not converge. |

### 6.3 Component Props

```typescript
interface CalloutToast {
  id: string;
  title: string;
  message: string;
  accentColor: string; // tailwind border color class
}
```

Toast queue is managed in `App.tsx` via `useState<CalloutToast[]>`.

---

## 7. Trigger Logic in App.tsx

All trigger detection runs inside a `useEffect` that watches `prState`, `config`, and surfer step count. Example pattern:

```typescript
useEffect(() => {
  if (prState.converged && !firedCallouts.has('converged')) {
    enqueueCallout({ id: 'converged', ... });
    setFiredCallouts(prev => new Set(prev).add('converged'));
  }
}, [prState.converged]);
```

`firedCallouts` is a `Set<string>` in component state (resets on page reload — intentional).

---

## 8. Testing

No new unit tests needed (no new core math). Manual testing checklist:

- PageRank 101 panel opens by default and is collapsible
- All four section texts render correctly
- Mode hint changes when mode toggle is clicked
- Mode hint fades after 45 seconds in the same mode
- Each callout fires exactly once per session for its trigger
- Toast auto-dismisses after 8 seconds
- Toast dismiss button (✕) works
- New callout while one is visible: queued, not dropped
- `dominant-node` callout correctly names the dominant node and percentage
- `dangling-node` callout fires when a node with zero out-edges exists

---

## 9. Out of Scope

- No changes to core math (`core/`)
- No changes to Matrix View or Math Explainer content
- No guided tour or onboarding overlay
- No localStorage persistence for dismissed callouts
- No unit tests for UI components (consistent with existing test scope)
