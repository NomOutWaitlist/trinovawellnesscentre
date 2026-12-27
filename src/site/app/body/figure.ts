import { BODY_DATA } from './bodyData';

/*
 * Draws the Trinova figure: a sculpted body stored as horizontal outlines, one every half to one
 * centimetre, like the layers of a scan. Layers are painted from the floor up, each one filled so it
 * hides what is behind it. That is all it takes to read as a solid body from any side.
 */

export type Organ = 'brain' | 'spine' | 'gut' | 'lungs' | 'heart';

interface Layer {
  y: number;
  x: Float32Array;
  z: Float32Array;
  /** Outward direction at each point, for shading. */
  nx: Float32Array;
  nz: Float32Array;
}

/** Where the camera looks (centimetres on the body), from which side, and where that lands on the canvas. */
export interface View {
  yaw: number;
  pitch: number;
  x: number;
  y: number;
  z: number;
  /** Pixels per centimetre. */
  zoom: number;
  ox: number;
  oy: number;
}

export interface Theme {
  fill: string;
  line: string;
  hot: string;
  organFill: string;
  /** Lit from behind: outlines catch the light and the front falls into shade. */
  rim?: boolean;
  /** Pixels between scan lines before finer ones appear. */
  gap: number;
  /** Second colour for organs, blended in from top to bottom. */
  hotLow?: string;
}

export const THEMES = {
  cobalt: { fill: '#0a3dad', line: '222,233,255', hot: '255,193,69', organFill: '#00257d', gap: 3.8 },
  night: { fill: '#062a7c', line: '205,221,255', hot: '255,193,69', organFill: '#001a57', gap: 3.8 },
  pine: { fill: '#0a7743', line: '214,247,225', hot: '255,193,69', organFill: '#00502a', gap: 3.8 },
  haze: { fill: '#f7f9ff', line: '0,51,160', hot: '232,146,0', organFill: '#dfe8fb', gap: 3.8 },
  /* Phones: a backlit figure on a deep gradient, with warm organs. */
  aurora: { fill: '#0a2a8f', line: '196,214,255', hot: '255,196,120', hotLow: '255,92,92', organFill: 'rgba(16,14,66,0.82)', rim: true, gap: 2.3 },
  grove: { fill: '#06573f', line: '190,245,220', hot: '255,206,128', hotLow: '255,112,84', organFill: 'rgba(2,38,30,0.82)', rim: true, gap: 2.3 },
} satisfies Record<string, Theme>;

export interface Glow {
  x: number;
  y: number;
  z: number;
  radius: number;
  strength: number;
  /** Glow on the left and the right alike, as for a pair of feet. */
  both?: boolean;
}

export interface Scene {
  view: View;
  theme: Theme;
  /** Layers above the scan show; `null` shows the whole body. Height in centimetres. */
  scan?: number | null;
  glow?: Glow | null;
  organs?: { name: Organ; amount: number }[];
  /** Ripple through the lines around the glow, 0 to 1, and how far along it is. */
  ripple?: number;
  phase?: number;
  /** Chest movement, -1 to 1. */
  breath?: number;
}

function decode(b64: string): Layer[] {
  const raw = atob(b64);
  const at = (i: number) => raw.charCodeAt(i);
  const i16 = (i: number) => ((at(i) | (at(i + 1) << 8)) << 16) >> 16;
  const i8 = (i: number) => (at(i) << 24) >> 24;
  const layers: Layer[] = [];
  const add = (y: number, x: number[], z: number[]) => {
    const n = x.length;
    let area = 0;
    for (let i = 0; i < n; i++) area += x[i] * z[(i + 1) % n] - x[(i + 1) % n] * z[i];
    const s = area > 0 ? 1 : -1;
    const nx = new Float32Array(n);
    const nz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = (i + n - 1) % n;
      const b = (i + 1) % n;
      const dx = x[b] - x[a];
      const dz = z[b] - z[a];
      const len = Math.hypot(dx, dz) || 1;
      nx[i] = (dz / len) * s;
      nz[i] = (-dx / len) * s;
    }
    layers.push({ y, x: Float32Array.from(x), z: Float32Array.from(z), nx, nz });
  };
  for (let i = 0; i < raw.length; ) {
    const y = i16(i) / 10;
    const kind = at(i + 2);
    const n = at(i + 3);
    i += 4;
    let qx = i16(i);
    let qz = i16(i + 2);
    i += 4;
    const x = [qx / 20];
    const z = [qz / 20];
    for (let k = 1; k < n; k++, i += 2) {
      qx += i8(i);
      qz += i8(i + 1);
      x.push(qx / 20);
      z.push(qz / 20);
    }
    if (kind === 1) {
      // Cut open on the centre line: the mirrored half closes it.
      for (let k = n - 2; k > 0; k--) {
        x.push(-x[k]);
        z.push(z[k]);
      }
      add(y, x, z);
    } else {
      add(y, x, z);
      if (kind === 0) add(y, x.map((v) => -v), z);
    }
  }
  return layers;
}

const cache: Partial<Record<keyof typeof BODY_DATA, Layer[]>> = {};
const layersOf = (part: keyof typeof BODY_DATA) => (cache[part] ??= decode(BODY_DATA[part]));

/** Camera distance in centimetres; far enough that the perspective stays gentle. */
const DISTANCE = 620;

export function project(view: View, x: number, y: number, z: number) {
  const c = Math.cos(view.yaw);
  const s = Math.sin(view.yaw);
  const px = x - view.x;
  const pz = z - view.z;
  const py = y - view.y;
  const rx = c * px + s * pz;
  const rz = -s * px + c * pz;
  const cp = Math.cos(view.pitch);
  const sp = Math.sin(view.pitch);
  const f = (DISTANCE / (DISTANCE - rz * cp - py * sp)) * view.zoom;
  return { x: view.ox + rx * f, y: view.oy - (py * cp - rz * sp) * f, facing: rz };
}

/** How visible a layer is at this zoom: finer layers fade in as the camera closes in. */
function layerAlpha(y: number, pxPerCm: number, gap: number) {
  const half = Math.round(y * 2);
  let stride = 1;
  while (stride < 16 && half % (stride * 2) === 0) stride *= 2;
  if (stride === 16) return 1;
  return Math.max(0, Math.min(1, ((stride / 2) * pxPerCm - gap) / (gap * 0.42)));
}

/** Mix two `r,g,b` strings. */
function blend(a: string, b: string, t: number) {
  const x = a.split(',').map(Number);
  const y = b.split(',').map(Number);
  return x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',');
}

const SHADES = [0.26, 0.44, 0.64, 0.82, 1];
const HEATS = [0.12, 0.24, 0.38, 0.55, 0.72];
const sx = new Float32Array(1024);
const sy = new Float32Array(1024);
const shade = new Uint8Array(1024);
const heat = new Float32Array(1024);

export function drawFigure(ctx: CanvasRenderingContext2D, W: number, H: number, scene: Scene) {
  const { view, theme, glow, scan, ripple = 0, phase = 0, breath = 0 } = scene;
  const c = Math.cos(view.yaw);
  const s = Math.sin(view.yaw);
  const cp = Math.cos(view.pitch);
  const sp = Math.sin(view.pitch);
  const thin = theme.rim ? Math.min(1.35, 0.7 + view.zoom * 0.07) : Math.min(1.7, 0.75 + view.zoom * 0.17);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  /** How far down the current organ we are, 0 to 1. */
  let organT = 0;
  const paint = (layer: Layer, alpha: number, organ: number) => {
    const n = layer.x.length;
    const py = layer.y - view.y;
    // The ribs lift a little with each breath.
    const swell = breath ? 1 + breath * 0.035 * Math.exp(-(((layer.y - 126) / 13) ** 2)) : 1;
    let minY = Infinity;
    let maxY = -Infinity;
    let hottest = 0;
    for (let i = 0; i < n; i++) {
      const lx = layer.x[i];
      const lz = layer.z[i] * swell;
      const px = lx - view.x;
      const pz = lz - view.z;
      const rx = c * px + s * pz;
      const rz = -s * px + c * pz;
      let lift = 0;
      if (glow && !organ) {
        const d = Math.hypot((glow.both ? Math.abs(lx) : lx) - glow.x, layer.y - glow.y, lz - glow.z);
        heat[i] = Math.exp(-((d / glow.radius) ** 2)) * glow.strength;
        if (ripple) lift = Math.sin(d * 0.95 - phase) * heat[i] * ripple * 1.5;
        if (heat[i] > hottest) hottest = heat[i];
      }
      const f = (DISTANCE / (DISTANCE - rz * cp - py * sp)) * view.zoom;
      sx[i] = view.ox + rx * f;
      sy[i] = view.oy - ((py + lift) * cp - rz * sp) * f;
      if (sy[i] < minY) minY = sy[i];
      if (sy[i] > maxY) maxY = sy[i];
      // Light from the upper left, in front.
      const wx = c * layer.nx[i] + s * layer.nz[i];
      const wz = -s * layer.nx[i] + c * layer.nz[i];
      const lit = wz * 0.8 - wx * 0.6;
      const tone = theme.rim ? 0.2 + 0.24 * Math.max(0, lit) + 0.72 * Math.abs(wx) ** 3 : lit * 0.62 + 0.42;
      shade[i] = Math.max(0, Math.min(4, Math.round(tone * 4)));
    }
    if (maxY < -4 || minY > H + 4) return;

    ctx.beginPath();
    ctx.moveTo(sx[0], sy[0]);
    for (let i = 1; i < n; i++) ctx.lineTo(sx[i], sy[i]);
    ctx.closePath();
    if (organ) {
      ctx.globalAlpha = organ;
      ctx.fillStyle = theme.organFill;
      ctx.fill();
      const colour = theme.hotLow ? blend(theme.hot, theme.hotLow, organT) : theme.hot;
      if (theme.rim) {
        // A soft halo, cheaper than a blur.
        ctx.strokeStyle = `rgba(${colour},0.16)`;
        ctx.lineWidth = thin * 5;
        ctx.stroke();
      }
      ctx.strokeStyle = `rgb(${colour})`;
      ctx.lineWidth = Math.min(2, thin * (view.zoom < 4 ? 0.95 : 1.15));
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    ctx.fillStyle = theme.fill;
    ctx.fill();
    if (alpha <= 0.02) return;
    ctx.lineWidth = thin;
    for (let b = 0; b < SHADES.length; b++) {
      let open = false;
      let any = false;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const j = i + 1 === n ? 0 : i + 1;
        if (shade[i] === b) {
          if (!open) ctx.moveTo(sx[i], sy[i]);
          ctx.lineTo(sx[j], sy[j]);
          open = true;
          any = true;
        } else open = false;
      }
      if (!any) continue;
      ctx.strokeStyle = `rgba(${theme.line},${(SHADES[b] * alpha).toFixed(3)})`;
      ctx.stroke();
    }
    // Warm lines near the spot, in a few strengths so each layer stays a handful of strokes.
    for (let b = 0; b < HEATS.length && hottest > HEATS[b]; b++) {
      const top = HEATS[b + 1] ?? 9;
      let open = false;
      let any = false;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const j = i + 1 === n ? 0 : i + 1;
        if (heat[i] > HEATS[b] && heat[i] <= top) {
          if (!open) ctx.moveTo(sx[i], sy[i]);
          ctx.lineTo(sx[j], sy[j]);
          open = true;
          any = true;
        } else open = false;
      }
      if (!any) continue;
      ctx.strokeStyle = `rgba(${theme.hot},${(Math.min(1, HEATS[b] * 1.75 + 0.1) * alpha).toFixed(3)})`;
      ctx.lineWidth = thin * (1 + HEATS[b] * 0.7);
      ctx.stroke();
    }
  };

  for (const layer of layersOf('body')) {
    if (scan != null && layer.y < scan) continue;
    paint(layer, layerAlpha(layer.y, view.zoom * cp, theme.gap), 0);
  }
  for (const organ of scene.organs ?? []) {
    if (organ.amount <= 0.01) continue;
    const layers = layersOf(organ.name);
    // Skip layers when they would crowd into a solid block.
    const gap = Math.abs((layers.find((l) => l.y !== layers[0].y)?.y ?? 1) - layers[0].y) * view.zoom * cp;
    const every = Math.max(1, Math.round((theme.rim ? 3.2 : 4.8) / gap));
    let level = -1;
    let last = NaN;
    for (const layer of layers) {
      if (layer.y !== last) { level++; last = layer.y; }
      if (scan != null && layer.y < scan) continue;
      organT = 1 - (layer.y - layers[0].y) / (layers[layers.length - 1].y - layers[0].y || 1);
      if (level % every === 0) paint(layer, 1, organ.amount);
    }
  }
}
