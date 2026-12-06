import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { MOTION_DURATION, MOTION_EASE, useIsDesktopInteractive } from '@/lib/motion';

/* -------------------------------------------------------------------------- */
/* 1. Top Scroll Progress Bar                                                 */
/* -------------------------------------------------------------------------- */
export function ScrollProgressBar() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[65] h-[2px] bg-gradient-to-r from-[#9186CE]/60 via-[#9186CE] to-white/90"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Desktop-Only Custom Cursor                                              */
/* -------------------------------------------------------------------------- */
type CursorMode = 'default' | 'pointer' | 'view';

export function CustomCursor() {
  const enabled = useIsDesktopInteractive();
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 260, damping: 26, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 260, damping: 26, mass: 0.45 });

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible((prev) => (prev ? prev : true));

      const target = e.target as HTMLElement | null;
      if (!target) {
        setMode('default');
        return;
      }

      if (target.closest('[data-cursor="view"]')) {
        setMode('view');
      } else if (
        target.closest('a, button, [role="button"], input, textarea, [data-cursor="pointer"]')
      ) {
        setMode('pointer');
      } else {
        setMode('default');
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const isView = mode === 'view';
  const isPointer = mode === 'pointer';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[75] overflow-hidden"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 180ms ease' }}
    >
      {/* Center Precision Dot */}
      <motion.div
        style={{ x: rawX, y: rawY }}
        animate={{
          scale: isView ? 0 : isPointer ? 0.65 : 1,
          opacity: isView ? 0 : 1,
        }}
        transition={{ duration: 0.16, ease: MOTION_EASE }}
        className="fixed top-0 left-0 -ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full bg-white"
      />

      {/* Trailing Ring / VIEW Pill */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: isView ? 1.85 : isPointer ? 1.45 : 1,
          borderColor:
            isView || isPointer
              ? 'rgba(145, 134, 206, 0.95)'
              : 'rgba(145, 134, 206, 0.5)',
          backgroundColor: isView
            ? 'rgba(145, 134, 206, 0.92)'
            : isPointer
            ? 'rgba(145, 134, 206, 0.12)'
            : 'rgba(145, 134, 206, 0)',
        }}
        transition={{ duration: 0.22, ease: MOTION_EASE }}
        className="fixed top-0 left-0 -ml-[18px] -mt-[18px] flex h-[36px] w-[36px] items-center justify-center rounded-full border"
      >
        {isView && (
          <span className="text-[6px] font-bold uppercase tracking-[0.16em] text-[#0B0A10]">
            VIEW
          </span>
        )}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Desktop-Only Magnetic Pull Wrapper                                      */
/* -------------------------------------------------------------------------- */
export function MagneticWrapper({
  children,
  strength = 0.28,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const enabled = useIsDesktopInteractive();
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 220, damping: 18, mass: 0.4 });

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const maxPull = 11;
    rawX.set(Math.max(-maxPull, Math.min(maxPull, dx * strength)));
    rawY.set(Math.max(-maxPull, Math.min(maxPull, dy * strength)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Ambient Background Layer (Film Grain 4% + Drifting Violet Orbs)         */
/* -------------------------------------------------------------------------- */
export function BackgroundLayer() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Slow-Drifting Violet Glow Orb 1 */}
      <div
        className="bg-orb-one absolute -top-[18vh] -left-[12vw] h-[540px] w-[540px] rounded-full blur-[120px] opacity-[0.09]"
        style={{
          background:
            'radial-gradient(circle, rgba(145,134,206,0.9) 0%, rgba(145,134,206,0) 70%)',
        }}
      />

      {/* Slow-Drifting Violet Glow Orb 2 */}
      <div
        className="bg-orb-two absolute top-[45vh] -right-[14vw] h-[600px] w-[600px] rounded-full blur-[130px] opacity-[0.08]"
        style={{
          background:
            'radial-gradient(circle, rgba(145,134,206,0.85) 0%, rgba(145,134,206,0) 70%)',
        }}
      />

      {/* Subtle 4% CSS Film Grain Overlay */}
      <div className="film-grain-overlay absolute -inset-4" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Short Session-Once Preloader (<= 1.5s, Skippable)                       */
/* -------------------------------------------------------------------------- */
const PRELOADER_SESSION_KEY = 'bj_preloader_seen_v1';

export function Preloader({ onFinished }: { onFinished: () => void }) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !window.sessionStorage.getItem(PRELOADER_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      if (visible) {
        setVisible(false);
        onFinished();
      }
      return;
    }

    if (!visible) {
      onFinished();
      return;
    }

    try {
      window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      onFinished();
    }, 1100);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        window.clearTimeout(timer);
        setVisible(false);
        onFinished();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [prefersReducedMotion, visible, onFinished]);

  const handleSkip = () => {
    try {
      window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setVisible(false);
    onFinished();
  };

  return (
    <AnimatePresence>
      {visible && !prefersReducedMotion && (
        <motion.div
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
          aria-label="Portfolio intro loader"
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#0B0A10] px-6"
        >
          <div className="flex flex-col items-center">
            {/* BJ. Logo Stroke Draw-In */}
            <div className="relative flex items-center justify-center">
              <svg
                width="148"
                height="62"
                viewBox="0 0 148 62"
                fill="none"
                aria-hidden="true"
                className="overflow-visible"
              >
                <motion.rect
                  x="2"
                  y="2"
                  width="144"
                  height="58"
                  rx="8"
                  stroke="rgba(145, 134, 206, 0.55)"
                  strokeWidth="1.25"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.75, ease: MOTION_EASE }}
                />
              </svg>

              <motion.span
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: MOTION_DURATION.fast, delay: 0.12, ease: MOTION_EASE }}
                className="absolute font-display text-3xl font-extrabold tracking-tight text-white"
              >
                BJ<span className="text-[#9186CE]">.</span>
              </motion.span>
            </div>

            {/* Thin Violet Progress Line (scaleX only) */}
            <div className="mt-6 h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.95, ease: MOTION_EASE }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full bg-[#9186CE]"
              />
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="mt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6E6A7D] hover:text-white transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
