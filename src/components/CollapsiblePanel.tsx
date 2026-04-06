import { useState } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export default function CollapsiblePanel({ title, subtitle, defaultOpen = false, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`border-t border-ink-700 ${open ? 'border-l-2 border-l-amber-600' : ''}`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2.5 px-4 py-3 hover:bg-ink-900/60 transition-colors text-left"
      >
        <span className="text-amber-600 w-3 select-none flex-shrink-0 font-mono text-sm">
          {open ? '−' : '+'}
        </span>
        <span className="text-sm font-semibold text-ink-200 tracking-wide uppercase">
          {title}
        </span>
        {subtitle && (
          <span className="ml-auto text-xs text-ink-500">
            {subtitle}
          </span>
        )}
      </button>
      {open && (
        <div className="bg-ink-950 border-t border-ink-700 px-4 py-4">
          {children}
        </div>
      )}
    </div>
  );
}
