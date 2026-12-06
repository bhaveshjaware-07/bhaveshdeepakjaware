import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, FileText, Linkedin } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  useFailSafeInView,
  VIEWPORT_ONCE,
} from '@/lib/motion';

interface RecruiterStripProps {
  onOpenResume: () => void;
}

export function RecruiterStrip({ onOpenResume }: RecruiterStripProps) {
  const prefersReducedMotion = useReducedMotion();
  const stripRef = useRef<HTMLDivElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(stripRef);
  const targetCount = portfolioData.recruiterStrip.internshipCount;
  const [displayCount, setDisplayCount] = useState<number>(targetCount);

  useEffect(() => {
    if (!isVisible || prefersReducedMotion) {
      setDisplayCount(targetCount);
      return;
    }

    let rafId = 0;
    const duration = 650;
    const start = performance.now();
    setDisplayCount(0);

    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayCount(Math.round(targetCount * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplayCount(targetCount);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible, prefersReducedMotion, targetCount]);

  return (
    <section
      aria-label="Quick recruiter summary"
      className="relative z-20 border-y border-white/12 bg-[#14121C]/75 backdrop-blur-md"
    >
      <div
        ref={stripRef}
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-8 xl:px-14 py-5 sm:py-6"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={isVisible ? { opacity: 1, y: 0 } : undefined}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          onViewportEnter={markVisible}
          transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
          className="flex flex-col items-center gap-4 lg:flex-row lg:flex-nowrap lg:items-center lg:justify-between lg:gap-4"
        >
          {/* Left: Status, Internships Count, Location */}
          <div className="flex w-full flex-col items-center gap-2 text-center sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-2 lg:flex lg:w-auto lg:min-w-0 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-3 xl:gap-5 lg:text-left">
            {/* Item 1: Status */}
            <div className="flex items-center justify-center gap-2 text-xs xl:text-sm text-[#E4E2EE] sm:col-span-2 lg:col-span-1 lg:justify-start sm:whitespace-nowrap">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#9186CE]" aria-hidden="true" />
              <span className="font-medium leading-none">{portfolioData.recruiterStrip.statusLabel}</span>
            </div>

            <span aria-hidden="true" className="hidden lg:block h-3.5 w-px shrink-0 bg-white/12" />

            {/* Item 2: Internships Count-Up */}
            <div className="flex items-center justify-center sm:justify-end lg:justify-start gap-2 text-xs xl:text-sm text-[#E4E2EE] whitespace-nowrap shrink-0">
              <span className="font-display text-sm xl:text-base font-extrabold text-white tabular-nums leading-none">
                {displayCount}
              </span>
              <span className="text-[#A6A2B5] leading-none">{portfolioData.recruiterStrip.internshipLabel}</span>
            </div>

            <span aria-hidden="true" className="hidden lg:block h-3.5 w-px shrink-0 bg-white/12" />

            {/* Item 3: Location */}
            <div className="flex items-center justify-center sm:justify-start text-xs xl:text-sm text-[#A6A2B5] whitespace-nowrap shrink-0 leading-none">
              {portfolioData.recruiterStrip.location}
            </div>
          </div>

          {/* Right: Minimal Boxless Text Links (View Resume | LinkedIn) */}
          <div className="flex shrink-0 items-center justify-center lg:justify-end gap-4 sm:gap-5 lg:gap-4 xl:gap-5">
            <button
              type="button"
              onClick={onOpenResume}
              className="group relative inline-flex items-center gap-2 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#A6A2B5] hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9186CE] focus-visible:outline-offset-4"
            >
              <FileText
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-[2px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                strokeWidth={1.75}
              />
              <span>View Resume</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#9186CE] transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </button>

            {portfolioData.hero.linkedinUrl && (
              <>
                <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-white/12" />
                <a
                  href={portfolioData.hero.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex items-center gap-1.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#A6A2B5] hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#9186CE] focus-visible:outline-offset-4"
                >
                  <Linkedin
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-[2px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    strokeWidth={1.75}
                  />
                  <span>LinkedIn</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                    strokeWidth={1.75}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#9186CE] transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
                  />
                </a>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
