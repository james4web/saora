/**
 * Small interactive chrome: mobile menu, nav dropdowns, accordions,
 * read-more bios, and the enquiry modal. Everything is delegated from
 * `document` once, so it survives view-transition navigations; per-page
 * state is reset on astro:before-swap.
 */
import { startScroll, stopScroll } from './motion';

const DESKTOP = '(min-width: 992px)';

function closeAllDropdowns(except?: Element | null): void {
  document.querySelectorAll<HTMLElement>('.navbar__dd.is-open').forEach((dd) => {
    if (dd === except) return;
    dd.classList.remove('is-open');
    dd.querySelector('button')?.setAttribute('aria-expanded', 'false');
  });
}

function closeMenu(): void {
  const nav = document.querySelector<HTMLElement>('.navbar');
  nav?.classList.remove('is-open');
  nav?.querySelector('.navbar__burger')?.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('menu-open');
  closeAllDropdowns();
}

function openModal(dlg: HTMLDialogElement): void {
  dlg.showModal();
  stopScroll();
  dlg.querySelector<HTMLElement>('input, textarea')?.focus();
}

export function initUI(): void {
  document.addEventListener('click', (e) => {
    const el = e.target as Element;

    // Hamburger
    const burger = el.closest?.('.navbar__burger');
    if (burger) {
      const nav = burger.closest('.navbar')!;
      const open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      document.documentElement.classList.toggle('menu-open', open);
      if (!open) closeAllDropdowns();
      return;
    }

    // Dropdown toggles (click works on touch + keyboard; desktop also hovers via CSS)
    const toggle = el.closest?.('.navbar__toggle');
    if (toggle) {
      const dd = toggle.closest('.navbar__dd')!;
      const open = !dd.classList.contains('is-open');
      closeAllDropdowns(dd);
      dd.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      return;
    }
    if (!el.closest?.('.navbar__dd')) closeAllDropdowns();

    // Accordion
    const header = el.closest?.('.accordion__header');
    if (header) {
      const item = header.closest('.accordion__item')!;
      const open = item.classList.toggle('is-open');
      header.setAttribute('aria-expanded', String(open));
      return;
    }

    // Read more / less (artist bios) — a <button>, not an <a href="#">: the
    // view-transition router grabs hash links before we can preventDefault
    const more = el.closest?.('[data-read-more]');
    if (more) {
      const box = more.closest('[data-clamp]')!;
      const expanded = box.classList.toggle('is-expanded');
      more.textContent = expanded ? more.getAttribute('data-less')! : more.getAttribute('data-more')!;
      more.setAttribute('aria-expanded', String(expanded));
      return;
    }

    // Enquiry modal
    if (el.closest?.('[data-modal-open]')) {
      const dlg = document.getElementById('enquiry') as HTMLDialogElement | null;
      if (dlg) openModal(dlg);
      return;
    }
    const dlg = el.closest?.('dialog.modal') as HTMLDialogElement | null;
    if (dlg?.open && (el === dlg || el.closest('[data-modal-close]'))) {
      dlg.close();
    }
  });

  // Desktop: hovering a dropdown opens it (mirrors the Webflow hover behaviour)
  document.addEventListener('mouseover', (e) => {
    if (!matchMedia(DESKTOP).matches) return;
    const dd = (e.target as Element).closest?.('.navbar__dd');
    if (!dd || dd.classList.contains('is-open')) return;
    closeAllDropdowns(dd);
    dd.classList.add('is-open');
    dd.querySelector('button')?.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('mouseout', (e) => {
    if (!matchMedia(DESKTOP).matches) return;
    const dd = (e.target as Element).closest?.('.navbar__dd');
    const to = (e as MouseEvent).relatedTarget as Element | null;
    if (dd && !(to && dd.contains(to))) {
      dd.classList.remove('is-open');
      dd.querySelector('button')?.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      closeMenu();
    }
  });

  // 'close' fires on Esc too; it doesn't bubble, so listen in capture
  document.addEventListener(
    'close',
    (e) => {
      if ((e.target as Element | null)?.classList?.contains('modal')) startScroll();
    },
    true
  );

  // Fresh page → closed chrome
  document.addEventListener('astro:before-swap', closeMenu);

  // Artist bios: only offer "read more" when the text actually overflows
  const measureClamps = () => {
    document.querySelectorAll<HTMLElement>('[data-clamp]').forEach((box) => {
      const inner = box.querySelector<HTMLElement>('[data-clamp-inner]');
      const btn = box.querySelector<HTMLElement>('[data-read-more]');
      if (!inner || !btn) return;
      const max = parseInt(getComputedStyle(box).getPropertyValue('--clamp-h'), 10) || 240;
      const overflows = inner.scrollHeight > max + 8;
      box.classList.toggle('has-overflow', overflows);
      btn.hidden = !overflows;
    });
  };
  document.addEventListener('astro:page-load', measureClamps);
  window.addEventListener('resize', measureClamps);
}
