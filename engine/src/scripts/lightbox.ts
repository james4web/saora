/**
 * Lightbox for the work-detail page. Native <dialog>, delegated listeners
 * so it survives view-transition navigations. Esc closes for free.
 */
import { startScroll, stopScroll } from './motion';

export function initLightbox(): void {
  document.addEventListener('click', (e) => {
    const el = e.target as Element;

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

  // 'close' fires on Esc too; it doesn't bubble, so listen in capture
  document.addEventListener(
    'close',
    (e) => {
      if ((e.target as Element | null)?.id === 'lightbox') startScroll();
    },
    true
  );
}
