/**
 * All motion lives here: Lenis smooth scroll + GSAP ScrollTrigger reveals.
 * Built to survive Astro view-transition navigations: one-time setup
 * (Lenis, listeners) is guarded; per-page setup (reveals) re-runs on
 * every astro:page-load. prefers-reduced-motion disables the lot.
 */
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let lenis: Lenis | null = null;
let bootstrapped = false;

/** Lightbox uses these to freeze the page behind the dialog */
export function stopScroll(): void {
  lenis?.stop();
}
export function startScroll(): void {
  lenis?.start();
}

function syncHeader(): void {
  document
    .querySelector('.site-header')
    ?.classList.toggle('is-scrolled', window.scrollY > 24);
}

function setupOnce(reduced: boolean): void {
  if (bootstrapped) return;
  bootstrapped = true;

  window.addEventListener('scroll', syncHeader, { passive: true });

  // Grid → detail morph: extend the router's preparation phase so the
  // detail page's hero image is fetched AND decoded before the view
  // transition runs. Without this the morph animates into a not-yet-loaded
  // image (flicker, or no visible animation at all). Capped at 800ms so a
  // slow network can never make navigation feel stuck.
  document.addEventListener('astro:before-preparation', (event) => {
    const ev = event as Event & {
      loader: () => Promise<void>;
      newDocument?: Document;
    };
    const original = ev.loader;
    ev.loader = async () => {
      await original();
      const target = ev.newDocument?.querySelector('.detail__zoom img');
      if (!target) return;
      const probe = new Image();
      const srcset = target.getAttribute('srcset');
      const sizes = target.getAttribute('sizes');
      if (srcset) probe.srcset = srcset;
      if (sizes) probe.sizes = sizes;
      probe.src = target.getAttribute('src') ?? '';
      await Promise.race([
        probe.decode().catch(() => undefined),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]);
    };
  });

  if (reduced) return;

  gsap.registerPlugin(ScrollTrigger);

  lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Same-page anchors scroll through Lenis so they inherit the easing.
  // Capture phase + stopPropagation: Astro's ClientRouter also intercepts
  // link clicks and does an instant native hash jump, which fights Lenis
  // (scroll "shudders" then snaps back). We must win that race every time —
  // listener registration order differs between dev and prod bundles.
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      if (!a || !lenis) return;
      const href = a.getAttribute('href')!;
      const target = href === '#top' ? 0 : document.querySelector(href);
      if (target === null) return;
      e.preventDefault();
      e.stopPropagation();
      lenis.scrollTo(target as HTMLElement | number, { offset: -24 });
    },
    { capture: true }
  );
}

/** Runs on every page load / view-transition swap */
export function initMotion(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setupOnce(reduced);
  syncHeader();

  if (reduced) {
    document.documentElement.classList.add('reduced-motion');
    return;
  }

  // Never arrive on a page with scrolling frozen (e.g. lightbox left it stopped)
  lenis?.start();

  // Landing on /#about etc. (cross-page nav): take over the hash scroll so
  // Lenis doesn't lerp back to its stale position
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) lenis?.scrollTo(target as HTMLElement, { offset: -24, immediate: true });
  }

  // Fresh page DOM → fresh triggers
  ScrollTrigger.getAll().forEach((t) => t.kill());

  gsap.set('.reveal', { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    once: true,
    onEnter: (els) =>
      gsap.to(els, {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        overwrite: true,
      }),
  });

  // Sidebar rail scrollspy — the active section gets the accent dash
  const spyLinks = document.querySelectorAll<HTMLAnchorElement>('[data-spy]');
  if (spyLinks.length) {
    const setActive = (id: string) =>
      spyLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.spy === id));
    for (const id of ['work', 'about', 'contact']) {
      const el = document.getElementById(id);
      if (!el) continue;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) setActive(id);
        },
      });
    }
  }

  ScrollTrigger.refresh();
  // Lazy images settle late; recompute trigger positions once they have
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
