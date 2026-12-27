import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Rotate3d, X, ZoomOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRACTITIONERS } from '../data/clinicData';
import { CONCERNS, type Concern } from '../data/concerns';
import type { Practitioner } from '../types/clinic';
import { CONCERN_SHOTS, isPhoneLayout, PHONE_BODY, WHOLE_BODY } from './body/shots';
import { FigureStage, type Insets } from './body/stage';
import { Portrait, Sheet } from './ui';

const teamFor = (c: Concern) => c.team.map((id) => PRACTITIONERS.find((p) => p.id === id)).filter((p): p is Practitioner => Boolean(p));
const listNames = (people: Practitioner[]) => new Intl.ListFormat('en-CA').format(people.map((p) => p.name));

/**
 * "What's bothering you?" A figure with six spots. Choosing one flies the camera to it and brings up who
 * can help; the figure can be turned with a finger at any time. On phones the figure fills the screen,
 * the spots pulse on the body and the wording sits in thumb reach; on laptops they are labelled beside it.
 */
export function HomeHero() {
  const [concern, setConcern] = useState<Concern | null>(null);
  const [scanning, setScanning] = useState(true);
  const [details, setDetails] = useState(false);
  // The panel keeps its last content while it slides away.
  const [shown, setShown] = useState<Concern>(CONCERNS[1]);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const callouts = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const panelChips = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const stage = useRef<FigureStage | null>(null);
  const chosen = useRef<Concern | null>(null);

  const insetsFor = (open: boolean): Insets => {
    const el = root.current;
    if (!el || !intro.current || !panel.current || !chips.current) return { top: 0, right: 0, bottom: 0, left: 0 };
    if (!isPhoneLayout()) return { top: 44, right: 0, bottom: 44, left: el.clientWidth * 0.42 };
    // Everything below the chips, chips included.
    const foot = el.getBoundingClientRect().bottom - chips.current.getBoundingClientRect().top;
    return open
      ? { top: 72, right: 0, bottom: foot + panel.current.offsetHeight - 4, left: 0 }
      : { top: 70, right: 0, bottom: foot + intro.current.offsetHeight - 64, left: 0 };
  };

  useLayoutEffect(() => {
    const el = canvas.current;
    const box = root.current;
    if (!el || !box) return;
    const s = new FigureStage(el, isPhoneLayout() ? PHONE_BODY : WHOLE_BODY, 'cobalt');
    stage.current = s;
    s.onScan = (y) => {
      if (y == null) setScanning(false);
    };
    s.overlay = (ctx, at, closeUp) => {
      if (isPhoneLayout()) {
        // The spots ride on the body as it turns; those on the far side dim.
        CONCERNS.forEach((c, i) => {
          const dot = dots.current?.children[i] as HTMLElement | undefined;
          if (!dot) return;
          const p = at(...c.callout.at);
          dot.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
          dot.style.opacity = p.facing < -3 ? '0.35' : '1';
        });
        return;
      }
      // Lines from each label to its spot, as on an anatomical chart.
      const alpha = 1 - closeUp * 1.6;
      const labels = callouts.current;
      if (alpha <= 0 || !labels) return;
      ctx.lineWidth = 1.25;
      CONCERNS.forEach((c, i) => {
        const b = labels.children[i] as HTMLElement | undefined;
        if (!b) return;
        const left = c.callout.side === 'left';
        const x0 = labels.offsetLeft + b.offsetLeft + (left ? b.offsetWidth + 6 : -6);
        const y0 = labels.offsetTop + b.offsetTop + b.offsetHeight / 2;
        const p = at(...c.callout.at);
        const elbow = left ? Math.max(x0, p.x - Math.abs(p.y - y0) - 8) : Math.min(x0, p.x + Math.abs(p.y - y0) + 8);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(elbow, y0);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.fillStyle = '#ffc145';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0033a0';
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    };
    s.resize(insetsFor(false));
    s.scan();
    const ro = new ResizeObserver(() => s.resize(insetsFor(Boolean(chosen.current))));
    for (const part of [box, intro.current, chips.current]) if (part) ro.observe(part);
    void document.fonts?.ready.then(() => s.resize(insetsFor(Boolean(chosen.current))));
    const release = s.enableDrag(box);
    return () => {
      ro.disconnect();
      release();
      s.destroy();
    };
  }, []);

  useEffect(() => {
    if (chosen.current === concern) return;
    chosen.current = concern;
    // Keep the matching chip in view without moving the page.
    for (const row of [chips.current, panelChips.current]) {
      const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (row && chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
    }
    stage.current?.go(concern ? CONCERN_SHOTS[concern.id] : isPhoneLayout() ? PHONE_BODY : WHOLE_BODY, insetsFor(Boolean(concern)));
  }, [concern]);

  const choose = (c: Concern) => {
    setShown(c);
    setConcern(c);
    navigator.vibrate?.(8);
  };
  const team = teamFor(shown);
  const bookSearch = { category: shown.bookCategory, concern: shown.id };
  const open = concern !== null;

  return (
    <section
      ref={root}
      className="art art-cobalt relative h-[calc(100svh+1.75rem)] min-h-[36rem] touch-pan-y select-none overflow-hidden text-white lg:h-[min(calc(100svh-4rem),50rem)] lg:min-h-[34rem] lg:cursor-grab lg:active:cursor-grabbing"
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div aria-hidden="true" className="art-fade pointer-events-none absolute inset-x-0 bottom-0 h-[60%] lg:hidden" />

      {/* Labels beside the whole figure */}
      <div
        ref={callouts}
        role="group"
        aria-label="What’s bothering you?"
        inert={open}
        className={cn('pointer-events-none absolute mx-auto transition-opacity duration-300 max-lg:hidden lg:left-[42%] lg:right-0 lg:top-12 lg:bottom-12 lg:max-w-[min(36rem,calc(58vw-13rem))]', (open || scanning) && 'opacity-0', open && 'invisible')}
      >
        {CONCERNS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => choose(c)}
            style={{ top: `${c.callout.top}%`, [c.callout.side]: 0 }}
            className={cn(
              'pointer-events-auto absolute flex min-h-12 items-center whitespace-pre-line font-heading font-semibold leading-[1.08] before:absolute before:-inset-x-3 before:-inset-y-1.5 before:content-[""] hover:text-marigold lg:text-xl',
              c.callout.side === 'left' ? 'text-left' : 'justify-end text-right',
            )}
          >
            {c.callout.text ?? c.label}
          </button>
        ))}
      </div>
      <p aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 flex items-center justify-center gap-1.5 text-sm font-medium text-blue-100 transition-opacity duration-300 max-lg:hidden lg:left-[42%] lg:bottom-4', (open || scanning) && 'opacity-0')}>
        <Rotate3d className="size-4" />Drag to turn
      </p>

      <button
        type="button"
        onClick={() => setConcern(null)}
        inert={!open}
        className={cn('btn btn-sm absolute bg-white text-cobalt transition-opacity duration-300 max-lg:!hidden lg:right-8 lg:top-8', !open && 'pointer-events-none opacity-0')}
      >
        <ZoomOut className="size-5" />Whole body
      </button>

      {/* Spots on the body, phones only */}
      <div ref={dots} data-still="" inert={open} className={cn('absolute left-0 top-0 transition-opacity duration-300 lg:hidden', (open || scanning) && 'pointer-events-none opacity-0')}>
        {CONCERNS.map((c) => (
          <button key={c.id} type="button" tabIndex={-1} aria-hidden="true" onClick={() => choose(c)} className="absolute -left-6 -top-6 flex size-12 items-center justify-center">
            <span className="body-dot" />
          </button>
        ))}
      </div>

      {/* In thumb reach on phones: the question, or who can help, above a row of answers. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-7 pb-[calc(var(--tabbar)+0.5rem)] lg:contents">
        <div className="grid items-end lg:contents">
          <div ref={intro} className={cn('px-5 pb-5 transition-[opacity,transform] duration-300 [grid-area:1/1] lg:absolute lg:left-10 lg:top-[9%] lg:w-[24rem] lg:transform-none lg:p-0 lg:opacity-100', open && '-translate-y-3 opacity-0')}>
            <h1 className="text-[clamp(2.75rem,13.2vw,3.5rem)] font-bold leading-[0.96] tracking-[-0.025em] lg:text-[4.5rem] lg:leading-[0.94]">What’s bothering you?</h1>
            <p className={cn('mt-3 max-w-[19rem] text-[1.0625rem] leading-snug text-white/75 transition-opacity lg:mt-5 lg:max-w-[21rem] lg:text-xl lg:text-blue-100', open && 'opacity-0')}>Tap a spot to meet the Brampton practitioners who can help.</p>
          </div>

          {/* Who can help */}
          <div
            ref={panel}
            data-still=""
            inert={!open}
            className={cn('hero-card relative mx-3 mb-3 select-text transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] [grid-area:1/1] lg:absolute lg:bottom-[5%] lg:left-10 lg:m-0 lg:w-[25rem] lg:cursor-auto lg:pb-7 lg:pt-6', open ? 'pointer-events-auto' : 'pointer-events-none translate-y-6 opacity-0 lg:translate-y-[calc(100%+6rem)] lg:opacity-100')}
          >
            <div ref={panelChips} className="swipe relative !mx-0 !gap-2 max-lg:!hidden" role="group" aria-label="Choose another spot">
              {CONCERNS.map((c) => (
                <button key={c.id} type="button" aria-pressed={shown.id === c.id} onClick={() => choose(c)} className="chip !bg-haze !text-cobalt aria-pressed:!bg-marigold aria-pressed:!text-night">{c.label}</button>
              ))}
            </div>
            <div className="p-5 lg:px-6 lg:pb-0 lg:pt-4">
              <div aria-live="polite">
                <h2 className="pr-10 text-[1.625rem] font-bold leading-[1.06] tracking-[-0.015em] lg:pr-0 lg:text-[1.75rem] lg:leading-[1.02] lg:text-cobalt">{shown.title}</h2>
                <p className="mt-2 hidden text-base leading-relaxed text-muted-foreground lg:block">{shown.description}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex shrink-0 -space-x-2.5">
                    {team.map((p) => <Portrait key={p.id} person={p} eager className="size-10 rounded-full ring-2 ring-[#1a2670] lg:size-12 lg:ring-white" />)}
                  </div>
                  <p className="text-[0.9375rem] leading-snug text-white/75 lg:text-muted-foreground">With {listNames(team)}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Link to="/book" search={bookSearch} className="btn btn-pine flex-1">Book for this</Link>
                <button type="button" onClick={() => setDetails(true)} className="btn btn-haze max-lg:!bg-white/15 max-lg:!text-white">What we do</button>
              </div>
            </div>
            <button type="button" aria-label="Show the whole body" onClick={() => setConcern(null)} className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-white/15 before:absolute before:-inset-1 before:content-[''] lg:hidden"><X className="size-5" /></button>
          </div>
        </div>
        <div ref={chips} className="swipe pointer-events-auto relative !mx-0 !gap-2 lg:!hidden" role="group" aria-label="What’s bothering you?">
          {CONCERNS.map((c) => {
            const on = concern?.id === c.id;
            return <button key={c.id} type="button" aria-pressed={on} onClick={() => choose(c)} className={cn('min-h-12 whitespace-nowrap rounded-full px-[1.125rem] text-base font-medium transition-colors duration-300', on ? 'bg-white text-foreground' : 'glass-dark')}>{c.label}</button>;
          })}
        </div>
      </div>

      <Sheet open={details} onOpenChange={setDetails} title={shown.title} description={shown.label}>
        <p className="text-base leading-relaxed">{shown.description}</p>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {shown.whatWeDo.map((w) => <li key={w} className="py-3 text-base font-medium">{w}</li>)}
        </ul>
        <ul className="mt-5 space-y-3">
          {team.map((p) => (
            <li key={p.id} className="flex items-center gap-3">
              <Portrait person={p} eager className="size-14 rounded-full" />
              <span><span className="block font-heading text-[1.0625rem] font-semibold">{p.name}</span><span className="block text-[0.9375rem] leading-snug text-muted-foreground">{p.role}</span></span>
            </li>
          ))}
        </ul>
        <Link to="/book" search={bookSearch} className="btn btn-pine mt-6 w-full">Book for this</Link>
      </Sheet>
    </section>
  );
}
