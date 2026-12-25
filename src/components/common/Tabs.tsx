import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import './Tabs.css';

export interface Tab {
  name: string;
  content: ReactNode;
}

interface Props {
  /** What the group is for, for screen readers. */
  label: string;
  tabs: readonly Tab[];
  /** The tab that opens first. */
  start?: number;
}

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** One panel at a time. The arrow keys move between tabs. */
export function Tabs({ label, tabs, start = 0 }: Props) {
  const id = useId();
  const [open, setOpen] = useState(start);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (e: KeyboardEvent) => {
    const step = STEPS[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (open + step + tabs.length) % tabs.length;
    setOpen(next);
    buttons.current[next]?.focus();
  };

  return (
    <>
      <div className="tabs" role="tablist" aria-label={label} onKeyDown={move}>
        {tabs.map(({ name }, i) => (
          <button key={name} ref={el => { buttons.current[i] = el; }} id={`${id}-tab-${i}`} role="tab" aria-selected={i === open} aria-controls={`${id}-panel`} tabIndex={i === open ? 0 : -1} onClick={() => setOpen(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="tab-panel" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${open}`}>{tabs[open].content}</div>
    </>
  );
}
