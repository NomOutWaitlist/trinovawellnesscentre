import type { Glow, Organ, THEMES } from './figure';

/** One framing of the figure: which side we see, how close, and what lights up. */
export interface Shot {
  /** Turn in radians. 0 faces us, π shows the back. */
  yaw: number;
  /** Camera tilt; the figure is always seen slightly from above. */
  pitch: number;
  x?: number;
  /** Height on the body the camera looks at, in centimetres from the floor. */
  y: number;
  z?: number;
  /** How many centimetres of body fill the frame from top to bottom. */
  span: number;
  organs?: Partial<Record<Organ, number>>;
  glow?: Omit<Glow, 'strength'>;
  /** The chest rises and falls. */
  breathes?: boolean;
}

export const WHOLE_BODY: Shot = { yaw: -0.38, pitch: 0.17, y: 85, span: 184 };

const BACK = Math.PI;

/** Close-ups for the six concerns on the home screen, by concern id. */
export const CONCERN_SHOTS: Record<string, Shot> = {
  'Sleep & Insomnia': { yaw: 0.95, pitch: 0.16, y: 159, span: 42, organs: { brain: 1 } },
  'ADHD & Brain Fog': { yaw: -0.8, pitch: 0.14, y: 159, span: 42, organs: { brain: 1 } },
  'Back & Neck Pain': { yaw: BACK - 0.42, pitch: 0.2, y: 124, span: 74, organs: { spine: 1 }, glow: { x: 0, y: 140, z: -7, radius: 9 } },
  'Bloating & Gut Trouble': { yaw: -0.32, pitch: 0.2, y: 105, span: 54, organs: { gut: 1 }, glow: { x: 0, y: 104, z: 9, radius: 13 } },
  'Anxiety & Stress': { yaw: 0.3, pitch: 0.18, y: 130, span: 62, organs: { lungs: 0.75, heart: 1 }, breathes: true },
  'Car Crash / MVA Injury': { yaw: BACK + 0.75, pitch: 0.18, y: 145, span: 54, organs: { spine: 1 }, glow: { x: 0, y: 144, z: -4, radius: 13 } },
};

export type ThemeName = keyof typeof THEMES;

/** Artwork for each service, by service id. */
export const SERVICE_ART: Record<string, { shot: Shot; theme: ArtTheme }> = {
  chiropractic: { theme: 'cobalt', shot: { yaw: BACK - 0.42, pitch: 0.2, y: 121, span: 74, organs: { spine: 1 } } },
  osteopathy: { theme: 'cobalt', shot: { yaw: 1.75, pitch: 0.16, y: 122, span: 112, organs: { spine: 1 } } },
  massage: { theme: 'cobalt', shot: { yaw: BACK + 0.55, pitch: 0.24, x: 4, y: 134, span: 52, glow: { x: 10, y: 137, z: -6, radius: 11, both: true } } },
  psychotherapy: { theme: 'night', shot: { yaw: -0.6, pitch: 0.16, y: 141, span: 70, organs: { heart: 1 }, breathes: true } },
  'clinical-psychology': { theme: 'night', shot: { yaw: 0.16, pitch: 0.12, y: 158, span: 42, organs: { brain: 1 } } },
  braincore: { theme: 'night', shot: { yaw: 0.98, pitch: 0.16, y: 159, span: 40, organs: { brain: 1 } } },
  /** Whole-body checkup in the booking form. */
  whole: { theme: 'night', shot: { yaw: 0.5, pitch: 0.17, y: 128, span: 104, organs: { brain: 1, lungs: 0.7, heart: 1, gut: 0.9 } } },
  esteck: { theme: 'night', shot: { yaw: 0.5, pitch: 0.17, y: 86, span: 184, organs: { brain: 1, lungs: 0.7, heart: 1, gut: 0.9 } } },
  'nutrition-coaching': { theme: 'pine', shot: { yaw: 0.42, pitch: 0.2, y: 109, span: 66, organs: { gut: 1 } } },
  'gut-balance': { theme: 'pine', shot: { yaw: -0.3, pitch: 0.24, y: 104, span: 46, organs: { gut: 1 } } },
  orthotics: { theme: 'cobalt', shot: { yaw: 0.62, pitch: 0.42, y: 9, z: 4, span: 40, glow: { x: 11, y: 0, z: 5, radius: 9, both: true } } },
  /** Kids and teens focus program. */
  youth: { theme: 'cobalt', shot: { yaw: -0.98, pitch: 0.16, y: 158, span: 42, organs: { brain: 1 } } },
  'mva-wsib': { theme: 'cobalt', shot: { yaw: BACK + 0.75, pitch: 0.18, y: 146, span: 52, organs: { spine: 1 }, glow: { x: 0, y: 145, z: -4, radius: 12 } } },
};

export type ArtTheme = Exclude<ThemeName, 'haze' | 'aurora' | 'grove'>;

/** Phones show every figure backlit on a gradient (see .art in styles.css); laptops keep flat colour. */
export const isPhoneLayout = () => window.matchMedia('(max-width: 1023px)').matches;
export const themeOnScreen = (theme: ThemeName): ThemeName => (isPhoneLayout() ? (theme === 'pine' ? 'grove' : 'aurora') : theme);

/** Home screen on phones: head to hips, large, with the spots still in view. */
export const PHONE_BODY: Shot = { yaw: -0.42, pitch: 0.15, y: 121, span: 108 };

const FALLBACK = { theme: 'cobalt' as const, shot: WHOLE_BODY };
export const artFor = (serviceId: string) => SERVICE_ART[serviceId] ?? FALLBACK;
