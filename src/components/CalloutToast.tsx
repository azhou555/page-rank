import { useState, useEffect } from 'react';

export interface Callout {
  id: string;
  title: string;
  message: string;
  accentColor: string; // Tailwind border-color class, e.g. 'border-green-400'
}

const ACCENT_MAP: Record<string, string> = {
  'border-green-400':  '#3cc97a',
  'border-yellow-400': '#c8963a',
  'border-orange-400': '#e07830',
  'border-purple-400': '#a080d8',
  'border-blue-400':   '#6090c8',
  'border-red-400':    '#e06060',
};

interface Props {
  callout: Callout | null;
  onDismiss: () => void;
}

export default function CalloutToast({ callout, onDismiss }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!callout) { setVisible(false); return; }
    const showTimer = setTimeout(() => setVisible(true), 10);
    const hideTimer = setTimeout(() => onDismiss(), 8_000);
    return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
  }, [callout?.id]);

  if (!callout) return null;

  const accent = ACCENT_MAP[callout.accentColor] ?? 'var(--amber-400)';

  return (
    <div
      className="fixed bottom-5 left-5 w-80 bg-ink-900 rounded shadow-2xl z-50 transition-all duration-300"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(10px)',
        borderLeft: `3px solid ${accent}`,
      }}
    >
      <div className="px-4 py-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div
            className="text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: accent }}
          >
            {callout.title}
          </div>
          <div className="text-sm text-ink-200 leading-relaxed">
            {callout.message}
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="text-sm text-ink-500 hover:text-ink-200 flex-shrink-0 mt-0.5 transition-colors"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
