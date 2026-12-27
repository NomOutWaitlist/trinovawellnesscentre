import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import type { Organ } from './body/figure';
import { isPhoneLayout, type Shot } from './body/shots';
import { FigureStage } from './body/stage';
import { Segmented } from './ui';

const SYSTEMS = [
  { value: 'brain', label: 'Brain', cause: 'When your brain is stuck in racing thoughts, it keeps sending alert signals to your muscles and stomach.', help: 'Calming your brainwaves helps muscles relax and digestion settle.', care: 'Brain training', to: 'braincore', organs: ['brain'], at: [0, 163, 2] as [number, number, number] },
  { value: 'mind', label: 'Emotions', cause: 'Stress and hard memories keep your neck, shoulders and jaw clenched.', help: 'Talk therapy and EMDR help your body feel safe enough to let go.', care: 'Counselling', to: 'psychotherapy', organs: ['heart'], at: [1.5, 123, 6] as [number, number, number] },
  { value: 'spine', label: 'Spine', cause: 'Stiff joints and muscle knots can bring on headaches and drain your energy.', help: 'Hands-on care takes the pressure off and gets you moving.', care: 'Chiropractic care', to: 'chiropractic', organs: ['spine'], at: [0, 141, -4] as [number, number, number] },
  { value: 'gut', label: 'Gut', cause: 'Most of your body’s serotonin is made in your gut, so an irritated stomach can bring fog and low mood.', help: 'Settling digestion supports steadier energy and a clearer head.', care: 'Nutrition coaching', to: 'nutrition-coaching', organs: ['gut'], at: [0, 101, 5] as [number, number, number] },
] as const;

type System = (typeof SYSTEMS)[number];

const shotFor = (s: System): Shot => ({
  yaw: s.value === 'spine' ? 0.95 : 0.45,
  pitch: 0.16,
  y: 131,
  span: 92,
  organs: Object.fromEntries((['brain', 'heart', 'spine', 'gut'] as Organ[]).map((o) => [o, (s.organs as readonly Organ[]).includes(o) ? 1 : 0.22])),
});

/** Pick a part of the body and see its signals run to the others. */
export function SystemsMap() {
  const [value, setValue] = useState<System['value']>('brain');
  const active = SYSTEMS.find((s) => s.value === value) ?? SYSTEMS[0];
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<FigureStage | null>(null);
  const current = useRef<System>(active);
  const since = useRef(0);

  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const s = new FigureStage(el, shotFor(current.current), 'haze');
    stage.current = s;
    const ink = isPhoneLayout() ? '#ffffff' : '#0033a0';
    s.overlay = (ctx, at, _closeUp, now) => {
      const from = at(...current.current.at);
      const t = (now - since.current) / 1000;
      SYSTEMS.forEach((other, i) => {
        if (other.value === current.current.value) return;
        const to = at(...other.at);
        // Bow each line out to its own side so they stay apart.
        const bend = Math.abs(to.y - from.y) * (i % 2 ? 0.42 : -0.42) * (to.y > from.y ? 1 : -1);
        const cx = (from.x + to.x) / 2 + bend;
        const cy = (from.y + to.y) / 2;
        const point = (u: number) => ({ x: (1 - u) ** 2 * from.x + 2 * u * (1 - u) * cx + u * u * to.x, y: (1 - u) ** 2 * from.y + 2 * u * (1 - u) * cy + u * u * to.y });
        const reach = Math.max(0, Math.min(1, (t - 0.25) / 0.7));
        if (reach <= 0) return;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        for (let k = 1; k <= 24; k++) {
          const p = point((k / 24) * reach);
          ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        const dot = (p: { x: number; y: number }, r: number) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = ink;
          ctx.fill();
        };
        if (reach === 1) dot(to, 6);
        if (t < 3.6) for (let k = 0; k < 2; k++) {
          const u = (t * 0.75 + k * 0.5) % 1;
          if (u < reach) dot(point(u), 4.5);
        }
      });
      ctx.beginPath();
      ctx.arc(from.x, from.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffc145';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    };
    s.resize({ top: 10, bottom: 0 });
    const ro = new ResizeObserver(() => s.resize());
    ro.observe(el);
    const release = s.enableDrag(el);
    return () => {
      ro.disconnect();
      release();
      s.destroy();
    };
  }, []);

  useEffect(() => {
    if (current.current === active) return;
    current.current = active;
    since.current = performance.now();
    stage.current?.go(shotFor(active), undefined, 700);
    stage.current?.animateOverlay(3700);
  }, [active]);

  return (
    <div className="systems art-night overflow-hidden rounded-sheet max-lg:-mx-3 sm:max-lg:mx-0 lg:grid lg:grid-cols-2 lg:items-center">
      <canvas ref={canvas} aria-hidden="true" className="block h-[22rem] w-full touch-pan-y cursor-grab lg:h-[31rem]" />
      <div className="relative m-2 rounded-[1.75rem] bg-white p-4 lg:m-6 lg:rounded-panel lg:p-7">
        <Segmented label="Part of the body" options={SYSTEMS} value={value} onChange={setValue} />
        <div aria-live="polite" className="min-h-[11.5rem] px-1 pt-5 sm:min-h-0">
          <p className="font-heading text-xl font-medium leading-snug lg:text-[1.375rem]">{active.cause}</p>
          <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">{active.help}</p>
        </div>
        <Link to="/services/$serviceId" params={{ serviceId: active.to }} className="mt-2 inline-flex min-h-11 items-center gap-1 px-1 font-heading text-[1.0625rem] font-semibold text-cobalt">{active.care}<ChevronRight className="size-5" /></Link>
      </div>
    </div>
  );
}
