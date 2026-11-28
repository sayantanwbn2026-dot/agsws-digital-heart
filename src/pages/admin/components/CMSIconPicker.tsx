import { useMemo } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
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
 * Icon chooser. Replaces the free-text "Icon Name" inputs, where an editor had
 * to know and spell an exact lucide identifier and got no feedback when they
 * got it wrong.
 *
 * Laid out inline rather than as a popover: most fields offer only three to
 * seven icons, and a dropdown inside the editor's scrollable modal was clipped
 * by that container and chained its scrolling to the page behind it.
 */
const CMSIconPicker = ({ value, onChange, label, allowed }: Props) => {
  const names = useMemo(() => {
    const base = allowed?.length ? allowed : Object.keys(ICON_MAP);
    return base.filter((n) => ICON_MAP[n]);
  }, [allowed]);

  // True when the stored value won't render as chosen — either it isn't a known
  // icon, or it's outside the set this section supports, in which case the
  // public page quietly substitutes its own default.
  const unknown = Boolean(value) && !names.includes(value);
  // Only a long list needs to scroll; a handful of icons should just sit there.
  const scrolls = names.length > 24;

  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-muted-foreground">
          {label}
        </label>
      )}

      <div
        className={`rounded-lg border bg-background p-2 ${
          unknown ? 'border-amber-500' : 'border-border'
        } ${scrolls ? 'max-h-[168px] overflow-y-auto overscroll-contain' : ''}`}
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-1.5">
          {names.map((name) => {
            const Icon = ICON_MAP[name];
            const active = name === value;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                title={name}
                onClick={() => onChange(active ? '' : name)}
                className={`relative flex flex-col items-center gap-1 rounded-md border px-1 py-2 transition-colors ${
                  active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon size={18} />
                <span className="w-full truncate text-center text-[9px] leading-tight">{name}</span>
                {active && <Check size={9} className="absolute right-1 top-1" />}
              </button>
            );
          })}
        </div>
      </div>

      {unknown && (
        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-amber-600">
          <AlertTriangle size={12} className="mt-px shrink-0" />
          <span>
            &ldquo;{value}&rdquo; isn&rsquo;t available here, so the site shows a default icon
            instead. Pick one above.
          </span>
        </p>
      )}
    </div>
  );
};

export default CMSIconPicker;
