import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Signed-in and sign-in pages are for getting things done, so nothing moves there. */
const STILL = /^\/(portal|admin|login|signup|forgot-password|reset-password)/;

/**
 * Sections below the first screen rise gently into view once, as someone scrolls to them.
 *
 * Nothing is hidden in the page's HTML: this only prepares sections after the page is running,
 * so the text is still there without JavaScript, when printing and for search engines.
 * It does nothing when the device, or our own accessibility menu, asks for less movement.
 */
export default function Reveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('nm');
    if (still || STILL.test(pathname) || !('IntersectionObserver' in window)) return;

    const waiting: HTMLElement[] = [];
    document.querySelectorAll<HTMLElement>('main .page-container > *').forEach((block) => {
      if (block.getBoundingClientRect().top < window.innerHeight) return;
      // Rows of cards arrive one after another; everything else arrives as one piece.
      const list = block.matches('ul.grid, ol.grid') ? block : block.querySelector<HTMLElement>(':scope > ul.grid, :scope > ol.grid');
      const items = list && block.children.length === 1 ? Array.from(list.children) : list === block ? Array.from(block.children) : [block];
      items.forEach((item, index) => {
        const el = item as HTMLElement;
        el.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 60}ms`);
        el.dataset.reveal = 'wait';
        waiting.push(el);
      });
    });

    const clear = (el: HTMLElement) => {
      delete el.dataset.reveal;
      el.style.removeProperty('--reveal-delay');
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          const el = target as HTMLElement;
          observer.unobserve(el);
          // Never fade something a keyboard user has just moved to.
          if (el.contains(document.activeElement)) return clear(el);
          el.dataset.reveal = 'in';
          el.addEventListener('animationend', (e) => e.target === el && clear(el));
        });
      },
      { rootMargin: '0px 0px -40px 0px' },
    );
    waiting.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      waiting.forEach(clear);
    };
  }, [pathname]);

  return null;
}
