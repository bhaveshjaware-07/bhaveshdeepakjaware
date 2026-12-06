import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { portfolioData, StatItem } from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  useFailSafeInView,
  useIsDesktopInteractive,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import { SectionHeading } from './SectionHeading';

function CountUpStat({ stat, index }: { stat: StatItem; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(ref);
  const prefersReducedMotion = useReducedMotion();
  const isDesktopInteractive = useIsDesktopInteractive();

  const [displayValue, setDisplayValue] = useState<string>(() => {
    if (stat.displayText) return stat.displayText;
    return `${stat.prefix ?? ''}${stat.decimals ? stat.value.toFixed(stat.decimals) : stat.value}${stat.suffix ?? ''}`;
  });

  // 3D Tilt & Glare state (desktop only)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 20 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 20 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  useEffect(() => {
    if (!isVisible || prefersReducedMotion) return;

    const target = stat.value;
    const isYear = stat.displayText?.includes('2029');
    const startVal = isYear ? 2023 : 0;
    const duration = 950;
    const startTime = performance.now();

    // Slight overshoot curve (backOut with gentle overshoot)
    const easeOutBack = (t: number) => {
      const c1 = 1.25;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    let rafId = 0;
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutBack(progress);
      const current = startVal + (target - startVal) * eased;

      if (stat.decimals) {
        setDisplayValue(
          `${stat.prefix ?? ''}${Math.max(0, current).toFixed(stat.decimals)}${stat.suffix ?? ''}`
        );
      } else {
        setDisplayValue(
          `${stat.prefix ?? ''}${Math.max(0, Math.round(current))}${stat.suffix ?? ''}`
        );
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else if (stat.displayText) {
        setDisplayValue(stat.displayText);
      } else if (stat.decimals) {
        setDisplayValue(
          `${stat.prefix ?? ''}${stat.value.toFixed(stat.decimals)}${stat.suffix ?? ''}`
        );
      } else {
        setDisplayValue(`${stat.prefix ?? ''}${stat.value}${stat.suffix ?? ''}`);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible, prefersReducedMotion, stat]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktopInteractive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    rawRotateY.set((relX - 0.5) * 16);
    rawRotateX.set((0.5 - relY) * 16);
    setGlare({ x: relX * 100, y: relY * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      animate={isVisible ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      onViewportEnter={markVisible}
      transition={{
        duration: MOTION_DURATION.fast,
        delay: index * MOTION_STAGGER,
        ease: MOTION_EASE,
      }}
      style={isDesktopInteractive ? { perspective: 900 } : undefined}
    >
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          isDesktopInteractive
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className="group relative overflow-hidden rounded-xl border border-white/12 bg-[#14121C] p-6 transition-colors duration-200 hover:border-[#9186CE]/60"
      >
        {isDesktopInteractive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: glare.opacity,
              background: `radial-gradient(240px circle at ${glare.x}% ${glare.y}%, rgba(145, 134, 206, 0.2), transparent 68%)`,
            }}
          />
        )}

        <div className="relative z-10 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white tabular-nums">
          {displayValue}
        </div>
        <div className="relative z-10 mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#A6A2B5]">
          {stat.label}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function About() {
  const prefersReducedMotion = useReducedMotion();
  const narrativeRef = useRef<HTMLDivElement>(null);
  const { isVisible: narrativeVisible, markVisible: markNarrativeVisible } =
    useFailSafeInView(narrativeRef);

  return (
    <section id="about" className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading
          outlined={portfolioData.about.headingOutlined}
          solid={portfolioData.about.headingSolid}
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Narrative & Languages */}
          <motion.div
            ref={narrativeRef}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={narrativeVisible ? { opacity: 1, y: 0 } : undefined}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            onViewportEnter={markNarrativeVisible}
            transition={{ duration: MOTION_DURATION.medium, ease: MOTION_EASE }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-base sm:text-lg leading-[1.75] text-[#A6A2B5]">
              {portfolioData.about.summary}
            </p>

            <div className="border-t border-white/12 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                Languages
              </p>
              <p className="mt-2 text-sm sm:text-base font-medium text-white">
                {portfolioData.about.languagesLine}
              </p>
            </div>

            <div className="border-t border-white/12 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                Currently learning
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {portfolioData.about.currentlyLearning.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-white/12 bg-[#14121C] px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#E4E2EE] transition-colors hover:border-[#9186CE]/60 hover:text-white"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* 4 Count-Up Stat Cards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {portfolioData.about.stats.map((stat, idx) => (
              <CountUpStat key={stat.label} stat={stat} index={idx} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
