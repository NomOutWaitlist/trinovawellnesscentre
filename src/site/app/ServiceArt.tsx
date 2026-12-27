import { useLayoutEffect, useMemo, useRef, type MouseEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { cn } from '@/lib/utils';
import { BodyArt } from './body/BodyArt';
import { artFor } from './body/shots';
import type { Insets } from './body/stage';
import { MORPH, rememberOpened, returningFrom, tagArtwork } from './artworkMorph';

/** A link to a service whose artwork opens into the service screen, and folds back on return. */
export function ServiceLink({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !returningFrom(id)) return;
    tagArtwork(el);
    // Left to run even if this unmounts: a name that outlives its transition would join the next one.
    setTimeout(() => {
      const art = el.querySelector<HTMLElement>('[data-service-art]');
      if (art) art.style.viewTransitionName = '';
    }, 700);
  }, [id]);
  const open = (e: MouseEvent<HTMLAnchorElement>) => {
    rememberOpened(id);
    tagArtwork(e.currentTarget);
  };
  if (id === 'gut-balance') return <Link ref={ref} to="/programs/balance" onClick={open} className={className}>{children}</Link>;
  return <Link ref={ref} to="/services/$serviceId" params={{ serviceId: id }} onClick={open} className={className}>{children}</Link>;
}

/** The figure framed for a service. `closer` below 1 moves the camera in. */
export function ServiceArt({ id, insets, closer = 1, className }: { id: string; insets?: Partial<Insets>; closer?: number; className?: string }) {
  const art = artFor(id);
  const shot = useMemo(() => ({ ...art.shot, span: art.shot.span * closer }), [art, closer]);
  return (
    <span data-service-art="" className={cn('art block overflow-hidden', `art-${art.theme}`, className)}>
      <BodyArt shot={shot} theme={art.theme} insets={insets} />
    </span>
  );
}

/** Tall card for the home screen: artwork with the service named over its foot. */
export function ServiceCard({ id, title, text, className }: { id: string; title: string; text: string; className?: string }) {
  const { theme } = artFor(id);
  return (
    <ServiceLink id={id} className={cn('relative block h-[27rem] w-[min(80vw,20rem)] overflow-hidden rounded-sheet text-white', `art-${theme}`, className)}>
      <ServiceArt id={id} closer={0.8} insets={{ top: 20, bottom: 112 }} className="absolute inset-0 rounded-sheet" />
      <span aria-hidden="true" className="art-fade absolute inset-x-0 bottom-0 h-3/5" />
      <span className="absolute inset-x-0 bottom-0 p-6">
        <span className="block font-heading text-[1.75rem] font-bold leading-[1.02] tracking-[-0.015em]">{title}</span>
        <span className="mt-2 block text-base leading-snug text-white/90">{text}</span>
      </span>
    </ServiceLink>
  );
}

/** Artwork that heads a service or program screen. It can be turned with a finger. */
export function ArtHero({ id, children }: { id: string; children: React.ReactNode }) {
  const { shot, theme } = artFor(id);
  return (
    <section className={cn('art relative overflow-hidden text-white lg:grid lg:grid-cols-2', `art-${theme}`)}>
      <div className="relative h-[min(58svh,30rem)] lg:order-2 lg:h-auto lg:min-h-[35rem]" style={{ viewTransitionName: MORPH }}>
        <BodyArt shot={shot} theme={theme} phoneTop={44} turnable className="absolute inset-0" />
      </div>
      <div className="art-rise relative -mt-24 px-5 pb-9 pt-24 lg:order-1 lg:mt-0 lg:self-center lg:px-10 lg:py-14">
        {children}
      </div>
    </section>
  );
}
