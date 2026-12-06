import { RefObject, useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  fast: 0.4,
  medium: 0.7,
  slow: 1.0,
} as const;

export const MOTION_STAGGER = 0.08;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.1,
  margin: '0px 0px -10% 0px',
} as const;

/**
 * Returns true only on desktop viewports (>= 1024px) with a fine pointer/hover,
 * and when the user has not requested reduced motion.
 */
export function useIsDesktopInteractive(): boolean {
  const prefersReducedMotion = useReducedMotion();
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return matches && !prefersReducedMotion;
}

/**
 * Fail-safe viewport visibility tracker:
 * - Immediately visible when prefers-reduced-motion is active or IntersectionObserver is missing.
 * - Immediately visible if element is already within or scrolled past the viewport.
 * - Starts a 1.5s fail-safe timer once the element enters or nears the viewport so
 *   content can never remain stuck at opacity: 0.
 */
export function useFailSafeInView(ref: RefObject<HTMLElement | null>): {
  isVisible: boolean;
  markVisible: () => void;
} {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch {
      // ignore matchMedia errors
    }
    return false;
  });

  useEffect(() => {
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    if (isVisible) return;

    const el = ref.current;
    if (!el) return;

    let fallbackTimer: number | null = null;

    const reveal = () => {
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      setIsVisible(true);
    };

    const checkPosition = () => {
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      // Already passed above viewport or well inside viewport threshold
      if (rect.bottom < 0 || rect.top <= vh * 0.92) {
        reveal();
        return;
      }
      // Near bottom edge of viewport: guarantee reveal within 1.5s
      if (rect.top <= vh * 0.98 && fallbackTimer === null) {
        fallbackTimer = window.setTimeout(reveal, 1500);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (fallbackTimer === null) {
              fallbackTimer = window.setTimeout(reveal, 1500);
            }
            if (entry.intersectionRatio >= 0.08 || entry.boundingClientRect.top < window.innerHeight * 0.92) {
              reveal();
            }
          } else if (entry.boundingClientRect.top < 0) {
            reveal();
          }
        }
      },
      {
        threshold: [0, 0.08],
        rootMargin: '0px 0px -10% 0px',
      }
    );

    observer.observe(el);
    checkPosition();

    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
    };
  }, [ref, prefersReducedMotion, isVisible]);

  return {
    isVisible: Boolean(prefersReducedMotion) || isVisible,
    markVisible: () => setIsVisible(true),
  };
}
