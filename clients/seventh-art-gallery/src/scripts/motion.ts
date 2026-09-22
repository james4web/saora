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

  // Home hero onload: the room wipes in from the right while the title
  // resolves word by word (blur → sharp, rising), then the CTA settles.
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (hero) {
    const media = hero.querySelector<HTMLElement>('.home-hero__media');
    const img = hero.querySelector<HTMLElement>('.home-hero__media img');
    const words = hero.querySelectorAll<HTMLElement>('.hw');
    const cta = hero.querySelector<HTMLElement>('.home-hero__cta');
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (media && img) {
      tl.fromTo(
        media,
        { clipPath: 'inset(0 0 0 100%)' },
        { clipPath: 'inset(0 0 0 0%)', duration: 1.3, ease: 'power4.inOut' },
        0
      ).fromTo(img, { scale: 1.18, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.2 }, 0);
    }
    if (words.length) {
      tl.fromTo(
        words,
        { y: 40, opacity: 0, filter: 'blur(12px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.0, stagger: 0.09 },
        0.35
      );
    }
    if (cta) tl.fromTo(cta, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 1.15);
  }

  // Artist page onload: the portrait frame wipes open from the top while the
  // photograph settles from a slight zoom; then eyebrow → name → bio → site
  // link rise into place. Runs on every arrival (first load and client navs).
  const artistHero = document.querySelector<HTMLElement>('[data-artist-hero]');
  if (artistHero) {
    const media = artistHero.querySelector<HTMLElement>('.artist-hero__media');
    const img = media?.querySelector<HTMLElement>('img');
    const eyebrow = artistHero.querySelector<HTMLElement>('.eyebrow.hero-in');
    const name = artistHero.querySelector<HTMLElement>('h1.hero-in');
    const rest = artistHero.querySelectorAll<HTMLElement>('.artist-bio.hero-in, .artist-hero__site.hero-in');
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (media && img) {
      tl.fromTo(
        media,
        { clipPath: 'inset(0 0 100% 0)', autoAlpha: 1 },
        { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power4.inOut' },
        0
      ).fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0);
    }
    if (eyebrow) tl.fromTo(eyebrow, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.45);
    if (name) {
      tl.fromTo(
        name,
        { y: 30, autoAlpha: 0, filter: 'blur(8px)' },
        { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1.0 },
        0.55
      );
    }
    if (rest.length) tl.fromTo(rest, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12 }, 0.85);
  }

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
