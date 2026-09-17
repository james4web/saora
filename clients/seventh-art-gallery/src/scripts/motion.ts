/**
 * All motion lives here: Lenis smooth scroll + GSAP ScrollTrigger reveals.
 * One-time setup (Lenis, listeners) is guarded; per-page setup (reveals)
 * re-runs on every astro:page-load. prefers-reduced-motion disables the lot.
 */
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let lenis: Lenis | null = null;
let bootstrapped = false;

/** Lightbox / modal use these to freeze the page behind the dialog */
export function stopScroll(): void {
  lenis?.stop();
}
export function startScroll(): void {
  lenis?.start();
}

function setupOnce(reduced: boolean): void {
  if (bootstrapped) return;
  bootstrapped = true;

  // Card → detail morph: extend the router's preparation phase so the detail
  // page's hero image is fetched AND decoded before the view transition runs.
  // Capped at 800ms so a slow network can never make navigation feel stuck.
  document.addEventListener('astro:before-preparation', (event) => {
    const ev = event as Event & { loader: () => Promise<void>; newDocument?: Document };
    const original = ev.loader;
    ev.loader = async () => {
      await original();
      const target = ev.newDocument?.querySelector('.product__zoom img');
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
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      if (!a || !lenis) return;
      const href = a.getAttribute('href')!;
      if (href === '#') return;
      const target = href === '#top' ? 0 : document.querySelector(href);
      if (target === null) return;
      e.preventDefault();
      e.stopPropagation();
      lenis.scrollTo(target as HTMLElement | number, { offset: -80 });
    },
    { capture: true }
  );
}

/** Runs on every page load / view-transition swap */
export function initMotion(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setupOnce(reduced);

  if (reduced) {
    document.documentElement.classList.add('reduced-motion');
    return;
  }

  // Never arrive on a page with scrolling frozen (e.g. a dialog left it stopped)
  lenis?.start();

  if (window.location.hash && window.location.hash !== '#') {
    const target = document.querySelector(window.location.hash);
    if (target) lenis?.scrollTo(target as HTMLElement, { offset: -80, immediate: true });
  }

  // Fresh page DOM → fresh triggers
  ScrollTrigger.getAll().forEach((t) => t.kill());

  gsap.set('.reveal', { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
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

  // Home intro paragraph: words brighten as you scroll through it (the
  // Webflow "scroll text" interaction)
  const scrollText = document.querySelector<HTMLElement>('[data-scroll-text]');
  if (scrollText) {
    const words = scrollText.querySelectorAll('.w');
    if (words.length) {
      gsap.set(words, { opacity: 0.25 });
      gsap.to(words, {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: { trigger: scrollText, start: 'top 80%', end: 'bottom 45%', scrub: 0.4 },
      });
    }
  }

  ScrollTrigger.refresh();
  // Lazy images settle late; recompute trigger positions once they have
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
