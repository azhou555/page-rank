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
    <div className="border-t border-gray-800">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-gray-900 transition-colors text-left"
      >
        <span className={`text-gray-500 text-xs transition-transform ${open ? 'rotate-90' : ''}`}>▶</span>
        <span className="text-sm font-medium text-gray-300">{title}</span>
        {subtitle && <span className="ml-auto text-xs text-gray-600">{subtitle}</span>}
      </button>
      {open && (
        <div className="bg-gray-950 border-t border-gray-800 px-4 py-3">
          {children}
        </div>
      )}
    </div>
  );
}
