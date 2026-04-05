import { useState, useEffect } from 'react';
import type { InteractionMode } from '../types';

const HINTS: Record<InteractionMode, string> = {
  edit:     "Click canvas to add a node · Shift+click a node then another to add an edge · Select + Delete to remove",
  surfer:   "Watch the green bar catch up to blue — when they match, you're seeing PageRank as a stationary distribution",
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
