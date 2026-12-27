/*
 * Bookkeeping for the service artwork that grows into the next screen and folds back on return.
 * Kept apart from the artwork itself because the router needs it on every page.
 */

/** The view-transition name shared by the tapped artwork and the next screen's header. */
export const MORPH = 'service-art';
let lastOpened: string | null = null;

export function rememberOpened(id: string) {
  lastOpened = id;
}

/** True once for the service that was last opened, when its link is on screen again. */
export function returningFrom(id: string) {
  if (lastOpened !== id) return false;
  lastOpened = null;
  return true;
}

/** Names the artwork inside a link. Only one element at a time may carry the name. */
export function tagArtwork(link: HTMLElement) {
  document.querySelectorAll<HTMLElement>('[data-service-art]').forEach((el) => (el.style.viewTransitionName = ''));
  const art = link.querySelector<HTMLElement>('[data-service-art]');
  if (art) art.style.viewTransitionName = MORPH;
}

/** Whether the coming screen change opens artwork, or folds it back into the list it came from. */
export const artworkMoves = (goingBack: boolean) =>
  Boolean(document.querySelector('[data-service-art][style*="view-transition-name"]')) || (goingBack && lastOpened !== null);
