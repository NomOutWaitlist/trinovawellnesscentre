import { useLayoutEffect, useRef, useState } from 'react';
import { ScanLine } from 'lucide-react';
import { cn } from '@/lib/utils';
import { artFor } from './body/shots';
import { FigureStage } from './body/stage';

/** What the ES Teck scan reads, with the height on the figure where each one lights up. */
const READINGS = [
  { name: 'Stress level', text: 'Is your body stuck in fight or flight?', at: 158 },
  { name: 'Heart recovery', text: 'How well your heart bounces back', at: 120 },
  { name: 'Cell hydration', text: 'The water balance inside your body', at: 95 },
  { name: 'Circulation', text: 'Blood flow to your hands and feet', at: 14 },
];

/** Runs a scan down the figure and ticks off each reading as it passes. */
export function ScanDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<FigureStage | null>(null);
  const [read, setRead] = useState(READINGS.length);
  const [running, setRunning] = useState(false);

  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const s = new FigureStage(el, artFor('esteck').shot, 'night');
    stage.current = s;
    s.onScan = (y) => {
      setRead(y == null ? READINGS.length : READINGS.filter((r) => y <= r.at).length);
      if (y == null) setRunning(false);
    };
    s.resize({ top: 14, bottom: 14 });
    const ro = new ResizeObserver(() => s.resize());
    ro.observe(el);
    const release = s.enableDrag(el);
    return () => {
      ro.disconnect();
      release();
      s.destroy();
    };
  }, []);

  const run = () => {
    setRunning(true);
    setRead(0);
    stage.current?.scan(4200, 3.4);
  };

  return (
    <div className="grid grid-cols-[1fr_1.15fr] items-center gap-4 sm:gap-10">
      <canvas ref={canvas} aria-hidden="true" className="h-[27rem] w-full touch-pan-y cursor-grab sm:h-[32rem]" />
      <div>
        <dl className="space-y-5">
          {READINGS.map((r, i) => (
            <div key={r.name} className={cn('transition-opacity duration-300', i < read ? 'opacity-100' : 'opacity-25')}>
              <dt className="font-heading text-xl font-semibold leading-tight">{r.name}</dt>
              <dd className="mt-0.5 text-base leading-snug text-blue-100">{r.text}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={run} disabled={running} className="btn btn-sm mt-7 bg-white/15 text-white hover:bg-white/25"><ScanLine className="size-5" />{running ? 'Scanning…' : 'Run the scan'}</button>
      </div>
    </div>
  );
}
