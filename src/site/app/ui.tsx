import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { cn } from '@/lib/utils';
import type { Practitioner } from '../types/clinic';

export const PHONE_HREF = 'tel:+19054957748';
export const MAPS_HREF = 'https://maps.google.com/?q=178+John+Street+Unit+204+Brampton+ON+L6W2Z1';

/** Standard screen body: one readable column that widens on tablets and desktops. */
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-5xl px-5 pb-12 lg:px-10', className)}>{children}</div>;
}

/** Large title at the top of a screen. The top bar picks the short title up once this scrolls away. */
export function ScreenTitle({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className="pb-6 pt-3 lg:pt-10">
      <h1 className="max-w-3xl text-[clamp(2.375rem,11vw,3rem)] font-bold leading-[0.98] tracking-[-0.022em] text-foreground sm:text-6xl lg:text-cobalt">{title}</h1>
      {children && <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">{children}</p>}
    </header>
  );
}

export function Section({ title, intro, children, className }: { title?: ReactNode; intro?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('mt-14 lg:mt-24', className)}>
      {title && <h2 className="max-w-2xl text-[1.75rem] font-bold leading-[1.06] tracking-[-0.018em] text-foreground sm:text-[2.625rem] sm:leading-[1.02]">{title}</h2>}
      {intro && <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">{intro}</p>}
      <div className={title || intro ? 'mt-5' : ''}>{children}</div>
    </section>
  );
}

/** iOS-style segmented switch for two to four short options. */
export function Segmented<T extends string>({ options, value, onChange, label, dark }: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  dark?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={cn('flex rounded-full p-1', dark ? 'bg-white/12' : 'bg-haze')}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-11 flex-1 rounded-full px-3 text-[0.9375rem] font-semibold leading-tight transition-colors',
            value === o.value ? 'bg-white text-foreground shadow-[0_2px_8px_rgb(6_11_42/0.12)] lg:text-cobalt lg:shadow-none' : dark ? 'text-white' : 'text-muted-foreground lg:text-cobalt',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Bottom sheet on phones, the same sheet held to a readable width on larger screens. */
export function Sheet({ open, onOpenChange, title, description, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground={false}>
      <DrawerContent
        {...(description ? {} : { 'aria-describedby': undefined })}
        className="mx-auto max-h-[90svh] max-w-xl rounded-t-sheet border-0 bg-white outline-none"
      >
        <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-4">
          <div>
            <DrawerTitle className="text-2xl font-semibold leading-tight tracking-normal text-foreground">{title}</DrawerTitle>
            {description && <DrawerDescription className="mt-1 text-[0.9375rem] text-muted-foreground">{description}</DrawerDescription>}
          </div>
          <DrawerClose aria-label="Close" className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-full bg-haze text-foreground lg:text-cobalt">
            <X className="size-5" />
          </DrawerClose>
        </div>
        <div className="overflow-y-auto px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-2">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}

/** Portrait that falls back to initials when a photo is missing or fails to load. */
export function Portrait({ person, className, eager }: { person: Pick<Practitioner, 'name' | 'imageUrl'>; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // The image can fail before React attaches onError.
    if (img.current?.complete && img.current.naturalWidth === 0) setFailed(true);
  }, []);
  const initials = person.name.replace('Dr. ', '').split(/[\s-]+/).map((n) => n[0]).slice(0, 2).join('');
  if (!person.imageUrl || failed) {
    return (
      <span aria-hidden="true" className={cn('@container flex items-center justify-center overflow-hidden bg-sprout font-heading font-semibold text-pine max-lg:[background:linear-gradient(160deg,#dff3ff,#b9c9ff_70%)] max-lg:text-[#1b2f8f]', className)}>
        <span className="text-[38cqw] leading-none">{initials}</span>
      </span>
    );
  }
  return (
    <img
      ref={img}
      src={person.imageUrl}
      alt={person.name}
      width={260}
      height={260}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('bg-haze object-cover object-top', className)}
    />
  );
}

export function Accordion({ items, openFirst }: { items: readonly { q: string; a: ReactNode }[]; openFirst?: boolean }) {
  return (
    <div className="overflow-hidden rounded-panel bg-white">
      {items.map((item, i) => (
        <details key={item.q} open={openFirst && i === 0} className="group border-b border-border last:border-0">
          <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-5 py-4 font-heading text-[1.0625rem] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform lg:text-cobalt group-open:rotate-180" />
          </summary>
          <div className="max-w-2xl px-5 pb-5 text-base leading-relaxed text-muted-foreground">{item.a}</div>
        </details>
      ))}
    </div>
  );
}

export function Field({ label, hint, optional, children }: { label: string; hint?: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.9375rem] font-semibold text-foreground">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-sm leading-snug text-muted-foreground">{hint}</span>}
    </label>
  );
}

/** Confirmation that replaces a form. It scrolls itself into view, because the page shortens when the form goes. */
export function SuccessPanel({ children }: { children: ReactNode }) {
  return (
    <div role="status" ref={showPanel} className="scroll-mt-24 rounded-panel bg-sprout p-6 text-[#003a1f]">
      {children}
    </div>
  );
}

function showPanel(el: HTMLDivElement | null) {
  el?.scrollIntoView({ block: 'center' });
}
