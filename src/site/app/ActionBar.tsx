import type { ReactNode } from 'react';

/** Keeps a screen's main action in thumb reach, floating where the tabs would be. Sits inline on laptops. */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="app-tabbar fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
      <div className="float-actions mx-auto flex max-w-md gap-2">{children}</div>
    </div>
  );
}
