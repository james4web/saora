/**
 * Lightbox for the work-detail page. Native <dialog>, delegated listeners
 * so it survives view-transition navigations. Esc closes for free.
 */
import { startScroll, stopScroll } from './motion';

/* Works with other views (detail, side, back, installed): the page shows one at a time, the
   thumbnails switch it, and the lightbox opens on the same view and can step through them. */
function viewCount(): number {
  return document.querySelectorAll('[data-lb-view]').length;
}

/* Start loading every view (they are lazy by default) the first time someone shows interest. */
let warmed = false;
function warmViews(): void {
  if (warmed) return;
  warmed = true;
  document.querySelectorAll<HTMLImageElement>('.detail__zoom[data-view] img, [data-lb-view]').forEach((im) => { im.loading = 'eager'; });
}

/* Keep the current view on screen until the next one has loaded, so switching never shows a blank. */
let pending = 0;
function showView(i: number): void {
  const n = viewCount();
  if (n < 2) return;
  const k = ((i % n) + n) % n;
  warmViews();
  const img = document.querySelector<HTMLImageElement>(`.detail__zoom[data-view="${k}"] img`);
  if (img && !img.complete) {
    const ticket = ++pending;
    const go = () => { if (ticket === pending) applyView(k); };
    img.addEventListener('load', go, { once: true });
    img.addEventListener('error', go, { once: true });
    setTimeout(go, 4000);
    return;
  }
  pending++;
  applyView(k);
}

function applyView(k: number): void {
  document.querySelectorAll<HTMLElement>('.detail__zoom[data-view]').forEach((b) => { b.hidden = b.dataset.view !== String(k); });
  document.querySelectorAll<HTMLElement>('[data-view-thumb]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.viewThumb === String(k) ? 'true' : 'false'));
  document.querySelectorAll<HTMLElement>('[data-lb-view]').forEach((im) => { im.hidden = im.dataset.lbView !== String(k); });
}

function currentView(): number {
  const on = document.querySelector<HTMLElement>('[data-view-thumb][aria-pressed="true"]');
  return on ? Number(on.dataset.viewThumb) : 0;
}

export function initLightbox(): void {
  const warmOn = (e: Event) => { if ((e.target as Element).closest?.('[data-view-thumb], [data-lightbox-open]')) warmViews(); };
  document.addEventListener('pointerover', warmOn);
  document.addEventListener('focusin', warmOn);
  document.addEventListener('touchstart', warmOn, { passive: true });
  document.addEventListener('astro:page-load', () => { warmed = false; });

  document.addEventListener('click', (e) => {
    const el = e.target as Element;

    const thumb = el.closest?.<HTMLElement>('[data-view-thumb]');
    if (thumb) {
      showView(Number(thumb.dataset.viewThumb));
      return;
    }

    const step = el.closest?.<HTMLElement>('[data-lb-step]');
    if (step) {
      showView(currentView() + Number(step.dataset.lbStep));
      return;
    }

    if (el.closest?.('[data-lightbox-open]')) {
      const dlg = document.getElementById('lightbox') as HTMLDialogElement | null;
      if (dlg) {
        dlg.showModal();
        stopScroll();
      }
      return;
    }

    const dlg = document.getElementById('lightbox') as HTMLDialogElement | null;
    if (!dlg?.open) return;
    // Close on the × button or a click on the backdrop (target = dialog itself)
    if (el === dlg || el.closest?.('[data-lightbox-close]')) {
      dlg.close();
    }
  });

  // Arrow keys step through the views while the lightbox is open
  document.addEventListener('keydown', (e) => {
    const dlg = document.getElementById('lightbox') as HTMLDialogElement | null;
    if (!dlg?.open || viewCount() < 2) return;
    if (e.key === 'ArrowRight') showView(currentView() + 1);
    else if (e.key === 'ArrowLeft') showView(currentView() - 1);
  });

  // 'close' fires on Esc too; it doesn't bubble, so listen in capture
  document.addEventListener(
    'close',
    (e) => {
      if ((e.target as Element | null)?.id === 'lightbox') startScroll();
    },
    true
  );
}
