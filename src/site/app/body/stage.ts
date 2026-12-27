import { drawFigure, project, THEMES, type Glow, type Organ, type Theme, type View } from './figure';
import { themeOnScreen, type Shot } from './shots';

const ORGANS: Organ[] = ['spine', 'lungs', 'heart', 'gut', 'brain'];
const TOP = 173;

/** Space around the figure that other things cover, in pixels. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

type Camera = Omit<View, 'ox' | 'oy' | 'zoom'> & { span: number; organs: Record<Organ, number> };

export type Overlay = (ctx: CanvasRenderingContext2D, at: (x: number, y: number, z: number) => { x: number; y: number; facing: number }, closeUp: number, now: number) => void;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function cameraFor(shot: Shot): Camera {
  const organs = Object.fromEntries(ORGANS.map((o) => [o, shot.organs?.[o] ?? 0])) as Record<Organ, number>;
  return { yaw: shot.yaw, pitch: shot.pitch, x: shot.x ?? 0, y: shot.y, z: shot.z ?? 0, span: shot.span, organs };
}

/**
 * The camera and clock for one figure on one canvas. It only asks for frames while something is
 * moving, and stops while it is off screen.
 */
export class FigureStage {
  private ctx: CanvasRenderingContext2D | null;
  private theme: Theme;
  private W = 0;
  private H = 0;
  private insets: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  private insetsFrom: Insets | null = null;
  private from: Camera;
  private to: Camera;
  private shot: Shot;
  private lastGlow: Shot['glow'];
  private moveStart = 0;
  private moveMs = 0;
  private spin = 0;
  private spinSpeed = 0;
  private dragX: number | null = null;
  private dragAt = 0;
  private scanStart = 0;
  private scanMs = 0;
  private rippleStart = -1e9;
  private breatheUntil = 0;
  private overlayUntil = 0;
  private raf = 0;
  private visible = true;
  /** Drops to one pixel per pixel while moving on devices that cannot keep up. */
  private coarse = false;
  private slowFrames = 0;
  /** Full sharpness only matters once the figure stands still. */
  private moving = false;
  private still: boolean;
  private seen: IntersectionObserver | null = null;
  /** Drawn on top of the figure in every frame. */
  overlay: Overlay | null = null;
  /** Called with the scan height while a scan runs, then with null. */
  onScan: ((y: number | null) => void) | null = null;

  constructor(private canvas: HTMLCanvasElement, shot: Shot, theme: keyof typeof THEMES) {
    this.ctx = canvas.getContext('2d');
    this.theme = THEMES[themeOnScreen(theme)];
    this.shot = shot;
    this.to = cameraFor(shot);
    this.from = this.to;
    this.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in window) {
      this.seen = new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        if (this.visible) this.wake();
      });
      this.seen.observe(canvas);
    }
  }

  /** Match the canvas to its box. Returns false when nothing changed. */
  resize(insets?: Partial<Insets>) {
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    const changed = W !== this.W || H !== this.H;
    if (changed) {
      this.W = W;
      this.H = H;
      this.sharpen();
    }
    if (insets) this.insets = { ...this.insets, ...insets };
    if (changed || insets) this.draw(performance.now());
    return changed;
  }

  private sharpen() {
    const dpr = this.coarse ? 1 : Math.min(this.moving ? 2 : 3, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.W * dpr);
    this.canvas.height = Math.round(this.H * dpr);
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Fly to another framing. Insets can change with it, for example when a sheet comes up. */
  go(shot: Shot, insets?: Partial<Insets>, ms = 1050) {
    const now = performance.now();
    const current = this.camera(now);
    this.lastGlow = this.shot.glow;
    this.shot = shot;
    this.insetsFrom = this.currentInsets(now);
    if (insets) this.insets = { ...this.insets, ...insets };
    this.to = cameraFor(shot);
    // Take the short way round.
    current.yaw += this.spin;
    this.spin = 0;
    this.spinSpeed = 0;
    current.yaw = this.to.yaw + Math.atan2(Math.sin(current.yaw - this.to.yaw), Math.cos(current.yaw - this.to.yaw));
    this.from = current;
    this.moveStart = now;
    this.moveMs = this.still ? 0 : ms;
    this.rippleStart = this.still ? -1e9 : now + ms * 0.8;
    this.breatheUntil = shot.breathes && !this.still ? now + ms + 9000 : 0;
    this.wake();
  }

  /** Sweep a scan from head to foot, drawing the body as it goes and turning it to face its resting pose. */
  scan(ms = 1700, turn = 2.4) {
    if (this.still) {
      this.onScan?.(null);
      return;
    }
    const now = performance.now();
    this.scanStart = now;
    this.scanMs = ms;
    this.from = { ...this.to, yaw: this.to.yaw + turn };
    this.moveStart = now;
    this.moveMs = ms * 1.15;
    this.wake();
  }

  /** Keep frames coming for an overlay that moves. */
  animateOverlay(ms: number) {
    this.overlayUntil = this.still ? 0 : performance.now() + ms;
    this.wake();
  }

  redraw() {
    this.wake();
  }

  /** Let a finger or mouse turn the figure. Vertical swipes still scroll the page. */
  enableDrag(el: HTMLElement) {
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest('button, a, [data-still]')) return;
      this.dragX = e.clientX;
      this.dragAt = e.timeStamp;
      this.spinSpeed = 0;
    };
    const move = (e: PointerEvent) => {
      if (this.dragX == null) return;
      const turn = (e.clientX - this.dragX) * 0.0105;
      const dt = Math.max(1, e.timeStamp - this.dragAt);
      this.spin += turn;
      this.spinSpeed = mix(this.spinSpeed, turn / dt, 0.5);
      this.dragX = e.clientX;
      this.dragAt = e.timeStamp;
      this.wake();
    };
    const up = () => {
      if (this.dragX == null) return;
      this.dragX = null;
      if (this.still) this.spinSpeed = 0;
      this.wake();
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.seen?.disconnect();
  }

  private progress(now: number) {
    return this.moveMs ? Math.max(0, Math.min(1, (now - this.moveStart) / this.moveMs)) : 1;
  }

  private camera(now: number): Camera {
    const t = ease(this.progress(now));
    const a = this.from;
    const b = this.to;
    return {
      yaw: mix(a.yaw, b.yaw, t),
      pitch: mix(a.pitch, b.pitch, t),
      x: mix(a.x, b.x, t),
      y: mix(a.y, b.y, t),
      z: mix(a.z, b.z, t),
      span: Math.exp(mix(Math.log(a.span), Math.log(b.span), t)),
      organs: Object.fromEntries(ORGANS.map((o) => [o, mix(a.organs[o], b.organs[o], t)])) as Record<Organ, number>,
    };
  }

  private currentInsets(now: number): Insets {
    if (!this.insetsFrom) return this.insets;
    const t = ease(this.progress(now));
    const a = this.insetsFrom;
    const b = this.insets;
    return { top: mix(a.top, b.top, t), right: mix(a.right, b.right, t), bottom: mix(a.bottom, b.bottom, t), left: mix(a.left, b.left, t) };
  }

  private wake() {
    if (this.raf || !this.visible) return;
    let last = performance.now();
    if (!this.moving) {
      this.moving = true;
      if (window.devicePixelRatio > 2) this.sharpen();
    }
    const tick = (now: number) => {
      this.raf = 0;
      if (this.dragX == null && this.spinSpeed) {
        this.spin += this.spinSpeed * Math.min(40, now - last);
        this.spinSpeed *= Math.exp(-(now - last) / 420);
        if (Math.abs(this.spinSpeed) < 0.00004) this.spinSpeed = 0;
      }
      this.slowFrames = now - last > 30 ? this.slowFrames + 1 : 0;
      if (this.slowFrames > 3 && !this.coarse) {
        this.coarse = true;
        this.sharpen();
      }
      last = now;
      const busy = this.dragX != null || this.spinSpeed !== 0 || this.progress(now) < 1 || now < this.scanStart + this.scanMs
        || now < this.rippleStart + 1700 || now < this.breatheUntil || now < this.overlayUntil;
      if (!busy) {
        this.moving = false;
        if (this.coarse || window.devicePixelRatio > 2) {
          this.coarse = false;
          this.sharpen();
        }
      }
      this.draw(now);
      if (busy && this.visible) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private draw(now: number) {
    const { ctx, W, H } = this;
    if (!ctx || !W || !H) return;
    const cam = this.camera(now);
    const inset = this.currentInsets(now);
    const view: View = {
      yaw: cam.yaw + this.spin,
      pitch: cam.pitch,
      x: cam.x,
      y: cam.y,
      z: cam.z,
      zoom: Math.max(40, H - inset.top - inset.bottom) / cam.span,
      ox: inset.left + (W - inset.left - inset.right) / 2,
      oy: inset.top + (H - inset.top - inset.bottom) / 2,
    };
    const p = this.progress(now);
    const spot = p < 0.5 ? this.lastGlow : this.shot.glow;
    const glow: Glow | null = spot ? { ...spot, strength: Math.abs(p - 0.5) * 2 } : null;
    const rippling = Math.max(0, Math.min(1, (now - this.rippleStart) / 1700));
    const scanT = this.scanMs ? (now - this.scanStart) / this.scanMs : 1;
    const scan = scanT < 1 ? TOP - TOP * scanT : null;
    const breathLeft = (this.breatheUntil - now) / 9000;

    ctx.clearRect(0, 0, W, H);
    drawFigure(ctx, W, H, {
      view,
      theme: this.theme,
      scan,
      glow,
      organs: ORGANS.map((name) => ({ name, amount: cam.organs[name] })),
      ripple: rippling > 0 && rippling < 1 ? (1 - rippling) ** 2 : 0,
      phase: rippling * 15,
      breath: breathLeft > 0 ? Math.sin((1 - breathLeft) * Math.PI * 6 - Math.PI / 2) * Math.min(1, breathLeft * 4) : 0,
    });
    if (scan != null) this.drawScanPlane(ctx, view, scan);
    if (this.scanMs) {
      this.onScan?.(scan);
      if (scan == null) this.scanMs = 0;
    }
    // 0 while the whole body is in view, 1 in a close-up.
    const closeUp = Math.max(0, Math.min(1, (150 - cam.span) / 60));
    this.overlay?.(ctx, (x, y, z) => project(view, x, y, z), scan == null ? closeUp : 1, now);
  }

  /** The ring of light the scan leaves at the height it is reading. */
  private drawScanPlane(ctx: CanvasRenderingContext2D, view: View, y: number) {
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const p = project(view, Math.cos(a) * 42, y, Math.sin(a) * 30);
      if (i) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgb(${this.theme.hot})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
