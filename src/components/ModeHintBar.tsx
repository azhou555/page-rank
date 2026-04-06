import { useState, useEffect } from 'react';
import type { InteractionMode } from '../types';

const HINTS: Record<InteractionMode, string> = {
  edit:     'Click canvas to add a node · Shift+click two nodes to add an edge · Select + Delete to remove',
  surfer:   'Watch the green bar catch up to blue — when they match, you\'re seeing PageRank as a stationary distribution',
  rankflow: 'Click any node to see how much rank each incoming neighbor is contributing to it',
};

interface Props {
  mode: InteractionMode;
}

export default function ModeHintBar({ mode }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 45_000);
    return () => clearTimeout(timer);
  }, [mode]);

  return (
    <div
      className="text-xs text-ink-400 px-5 py-1.5 border-b border-ink-700 bg-ink-950 transition-opacity duration-1000"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {HINTS[mode]}
    </div>
  );
}
