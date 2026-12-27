import { useEffect, useRef, useState } from 'react';
import { isPhoneLayout } from './body/shots';

const TAU = Math.PI * 2;
/** Seconds of holding it takes to settle, and to drift back afterwards. */
const SETTLE = 4.2;
const DRIFT = 7;

/** A lake at dusk drawn in brainwave lines. Restless, the lines jitter and the picture dims; calm, they lie flat. */
function drawMovie(ctx: CanvasRenderingContext2D, W: number, H: number, calm: number, t: number) {
  const c = calm * calm * (3 - 2 * calm);
  const noisy = 1 - c;
  const phone = isPhoneLayout();
  ctx.fillStyle = phone ? '#0a0b38' : '#001a57';
  ctx.fillRect(0, 0, W, H);

  const sunY = H * (0.5 - 0.13 * c);
  const sunR = Math.min(W, H) * 0.17;
  ctx.globalAlpha = 0.12 + 0.88 * c;
  ctx.fillStyle = '#c6f2d4';
  ctx.beginPath();
  ctx.arc(W * 0.64, sunY, sunR, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;

  const rows = 30;
  const top = H * 0.42;
  for (let r = 0; r < rows; r++) {
    const d = r / (rows - 1);
    const y0 = top + (H * 1.02 - top) * d ** 1.25;
    const ridge = Math.max(0, 1 - d * 3.1);
    ctx.beginPath();
    for (let x = -4; x <= W + 4; x += 3) {
      const u = x / W;
      const hills = ridge * H * 0.2 * (0.55 * Math.exp(-(((u - 0.2) / 0.17) ** 2)) + 0.8 * Math.exp(-(((u - 0.94) / 0.2) ** 2)) + 0.16 * Math.sin(u * 9 + r * 0.25));
      const water = (1 - ridge) * Math.sin(u * TAU * (2.4 - d) + r * 0.9 + t * 0.5) * 2.4 * d;
      const static_ = noisy * (Math.sin(u * 95 + r * 7.3 + t * 9) + Math.sin(u * 171 - r * 3.1 - t * 13) + Math.sin(u * 38 + r * 1.7 + t * 5)) * (3.2 + 4.5 * d);
      const y = y0 - hills + water + static_;
      if (x < 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 4, H + 40);
    ctx.lineTo(-4, H + 40);
    ctx.closePath();
    ctx.fillStyle = phone
      ? `rgba(${Math.round(14 + 14 * c)},${Math.round(16 + 20 * c)},${Math.round(72 + 62 * c)},${0.55 + 0.45 * c})`
      : `rgba(0,${Math.round(31 + 12 * c)},${Math.round(102 + 20 * c)},${0.55 + 0.45 * c})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${Math.round(255 - 57 * c)},${Math.round(193 + 49 * c)},${Math.round(69 + 143 * c)},${0.35 + 0.55 * c})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

/** Hold the button and the picture settles, the way it does in a brain training session. */
export function CalmDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const holding = useRef(false);
  const calm = useRef(0);
  const start = useRef<() => void>(() => {});
  const [stage, setStage] = useState<'restless' | 'settling' | 'calm'>('restless');
  const [level, setLevel] = useState(0);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let idle = 0;
    let visible = false;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawMovie(ctx, W, H, calm.current, clock);
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!still) clock += dt;
      const before = calm.current;
      calm.current = Math.max(0, Math.min(1, before + (holding.current ? dt / SETTLE : -dt / DRIFT)));
      drawMovie(ctx, W, H, calm.current, clock);
      setLevel(Math.round(calm.current * 50) / 50);
      setStage(calm.current > 0.97 ? 'calm' : holding.current ? 'settling' : 'restless');
      // Fidget for a few seconds when it comes into view, then wait to be touched.
      idle = holding.current || calm.current > 0 ? 0 : idle + dt;
      raf = visible && (holding.current || calm.current > 0 || (!still && idle < 4)) ? requestAnimationFrame(tick) : 0;
    };
    start.current = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        idle = 0;
        start.current();
      }
    }, { threshold: 0.35 });
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const press = () => {
    holding.current = true;
    start.current();
  };
  const release = () => {
    holding.current = false;
    start.current();
  };

  const label = stage === 'calm' ? 'Clear. Let go when you like.' : stage === 'settling' ? 'Keep breathing out…' : 'Press, hold and breathe out';

  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-[#001a57] max-lg:bg-[#0a0b38] lg:rounded-sheet">
      <canvas ref={canvas} aria-hidden="true" className="block h-[19rem] w-full sm:h-[24rem]" />
      <div className="flex flex-col items-center px-5 pb-6 pt-5 text-center">
        <button
          type="button"
          onPointerDown={press}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(); }}
          onKeyUp={release}
          onBlur={release}
          // Screen readers send a click with no press: settle the picture for them.
          onClick={(e) => { if (e.detail === 0 && !holding.current && calm.current === 0) { press(); setTimeout(release, SETTLE * 1000); } }}
          className="relative w-full max-w-sm touch-none select-none overflow-hidden rounded-full bg-white/15 [-webkit-touch-callout:none]"
        >
          <span className="flex min-h-16 items-center justify-center px-5 font-heading text-lg font-semibold text-white">{label}</span>
          {/* The same words again, dark on green, uncovered as the picture settles. */}
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-sprout px-5 max-lg:bg-[var(--mint)] font-heading text-lg font-semibold text-[#003a1f]" style={{ clipPath: `inset(0 ${100 - level * 100}% 0 0)` }}>{label}</span>
        </button>
        <p className="mt-3 max-w-sm text-[0.9375rem] leading-snug text-blue-100">This demo follows your thumb. In a session, the sensors follow your brain.</p>
      </div>
    </div>
  );
}
