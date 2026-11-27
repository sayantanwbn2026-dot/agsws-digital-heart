import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, AlertTriangle } from 'lucide-react';
import { ICON_MAP } from '@/lib/icons';

interface Props {
  value: string;
  onChange: (name: string) => void;
  /** Omitted where the caller already renders its own label. */
  label?: string;
  /**
   * The icon names the consuming public component can actually render. Each
   * section on the site keeps its own small icon map and silently falls back to
   * a default when a name isn't in it, so offering the full set here would let
   * an editor pick something that renders as the wrong icon with no warning.
   */
  allowed?: string[];
}

/**
 * Visual icon picker. Replaces the free-text "Icon Name" inputs, where an
 * editor had to know and spell an exact lucide identifier and got no feedback
 * when they got it wrong.
 */
const CMSIconPicker = ({ value, onChange, label, allowed }: Props) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);

  const names = useMemo(() => {
    const base = allowed?.length ? allowed : Object.keys(ICON_MAP);
    return base.filter((n) => ICON_MAP[n]);
  }, [allowed]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? names.filter((n) => n.toLowerCase().includes(q)) : names;
  }, [names, query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const Current = value ? ICON_MAP[value] : null;
  // Warn when the saved value won't render as chosen — either it isn't a known
  // icon at all, or it's outside the set this particular section supports, in
  // which case the public page quietly substitutes its own default.
  const unknown = Boolean(value) && (!Current || !names.includes(value));

  return (
    <div ref={wrapRef} className="relative">
      {label && (
        <label className="block text-xs font-semibold text-muted-foreground mb-1.5 tracking-wide">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex h-10 w-full items-center gap-2.5 rounded-lg border bg-background px-3 text-left transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 ${
          unknown ? 'border-amber-500' : 'border-border focus:border-primary'
        }`}
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          {Current ? <Current size={14} /> : <span className="text-[10px] text-muted-foreground">—</span>}
        </span>
        <span className="flex-1 truncate text-sm text-foreground">
          {value || <span className="text-muted-foreground">Choose an icon…</span>}
        </span>
        <ChevronDown size={14} className="shrink-0 text-muted-foreground" />
      </button>

      {unknown && (
        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-amber-600">
          <AlertTriangle size={12} className="mt-px shrink-0" />
          <span>
            &ldquo;{value}&rdquo; isn&rsquo;t available here, so the site shows a default icon
            instead. Pick one below.
          </span>
        </p>
      )}

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-border bg-popover p-2 shadow-lg">
          <div className="relative mb-2">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons…"
              className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-2 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid max-h-[220px] grid-cols-6 gap-1 overflow-y-auto" role="listbox">
            {shown.map((name) => {
              const Icon = ICON_MAP[name];
              const active = name === value;
              return (
                <button
                  key={name}
                  type="button"
                  role="option"
                  aria-selected={active}
                  title={name}
                  onClick={() => { onChange(name); setOpen(false); setQuery(''); }}
                  className={`relative flex aspect-square items-center justify-center rounded-md border transition-colors ${
                    active
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon size={16} />
                  {active && (
                    <Check size={9} className="absolute right-0.5 top-0.5 text-primary" />
                  )}
                </button>
              );
            })}
            {shown.length === 0 && (
              <p className="col-span-6 py-6 text-center text-xs text-muted-foreground">
                No icon matches &ldquo;{query}&rdquo;.
              </p>
            )}
          </div>

          {value && (
            <button
              type="button"
              onClick={() => { onChange(''); setOpen(false); }}
              className="mt-2 w-full rounded-md border border-border py-1.5 text-[11px] text-muted-foreground hover:bg-muted"
            >
              Clear icon
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CMSIconPicker;
