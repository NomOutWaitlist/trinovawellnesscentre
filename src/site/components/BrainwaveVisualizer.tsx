import { useState } from 'react';
import { Segmented } from '../app/ui';

const BANDS = [
  { value: 'delta', label: 'Delta', title: 'Deep sleep and healing', text: 'These slow waves run while your body repairs itself at night. If they run high during the day, you can feel groggy and foggy.', cycles: 2, height: 44 },
  { value: 'theta', label: 'Theta', title: 'Daydreaming and creativity', text: 'Active when you drift off or daydream. When theta runs high while you work or study, it gets hard to stay on task.', cycles: 4, height: 34 },
  { value: 'alpha', label: 'Alpha', title: 'Calm and alert', text: 'Your brain’s resting state. Healthy alpha waves help you stay composed and clear-headed on a busy day.', cycles: 8, height: 26 },
  { value: 'beta', label: 'Beta', title: 'Busy and problem-solving', text: 'Useful for getting things done. When beta runs too fast, thoughts race and it is hard to switch off at night.', cycles: 18, height: 18 },
] as const;

type Band = (typeof BANDS)[number]['value'];

function wavePath(cycles: number, height: number) {
  const pts: string[] = [];
  for (let x = 0; x <= 400; x += 2) {
    const y = 60 + Math.sin((x / 400) * cycles * Math.PI * 2) * height * (0.82 + 0.18 * Math.sin(x / 31));
    pts.push(`${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`);
  }
  return pts.join('');
}

/** Pick a brainwave to see its rhythm and what it does. */
export function BrainwaveVisualizer() {
  const [active, setActive] = useState<Band>('alpha');
  const band = BANDS.find((b) => b.value === active) ?? BANDS[2];
  return (
    <div>
      <Segmented dark label="Brainwave" options={BANDS} value={active} onChange={setActive} />
      <svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true" className="my-5 h-28 w-full">
        <path key={active} d={wavePath(band.cycles, band.height)} fill="none" stroke="#c6f2d4" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" className="wave-draw" />
      </svg>
      <div aria-live="polite" className="min-h-[8.5rem] sm:min-h-[6rem]">
        <h3 className="text-xl font-semibold text-white">{band.title}</h3>
        <p className="mt-1.5 max-w-xl text-base leading-relaxed text-blue-100">{band.text}</p>
      </div>
    </div>
  );
}
