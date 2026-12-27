import { useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { isPhoneLayout, type Shot, type ThemeName } from './shots';
import { FigureStage, type Insets } from './stage';

/**
 * One framing of the figure as artwork. It is drawn before the first paint, so it can take part in a
 * screen change, and costs nothing afterwards. With `turnable` people can drag it round.
 */
export function BodyArt({ shot, theme, insets, phoneTop, turnable, className }: {
  shot: Shot;
  theme: ThemeName;
  insets?: Partial<Insets>;
  /** Space to leave at the top on phones, clear of the floating buttons. */
  phoneTop?: number;
  turnable?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { top, right, bottom, left } = insets ?? {};

  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const stage = new FigureStage(el, shot, theme);
    const frame = { top: (isPhoneLayout() ? phoneTop : undefined) ?? top ?? 0, right: right ?? 0, bottom: bottom ?? 0, left: left ?? 0 };
    stage.resize(frame);
    const ro = new ResizeObserver(() => stage.resize());
    ro.observe(el);
    const release = turnable ? stage.enableDrag(el) : undefined;
    return () => {
      ro.disconnect();
      release?.();
      stage.destroy();
    };
  }, [shot, theme, top, right, bottom, left, phoneTop, turnable]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={cn('block h-full w-full', turnable && 'cursor-grab touch-pan-y active:cursor-grabbing', className)}
    />
  );
}
