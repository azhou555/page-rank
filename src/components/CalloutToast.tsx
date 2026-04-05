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
    // Trigger slide-in on next frame
    const showTimer = setTimeout(() => setVisible(true), 10);
    // Auto-dismiss after 8s
    const hideTimer = setTimeout(() => onDismiss(), 8_000);
    return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
  }, [callout?.id]); // re-run when callout id changes

  if (!callout) return null;

  return (
    <div
      className={`fixed bottom-4 left-4 max-w-sm bg-gray-900 border-l-4 border border-gray-700 ${callout.accentColor} rounded-md shadow-lg p-3 transition-transform duration-300 z-50`}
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
