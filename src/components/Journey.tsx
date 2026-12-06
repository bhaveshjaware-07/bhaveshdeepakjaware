import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Award } from 'lucide-react';
import { CredentialItem, JourneyItem, portfolioData } from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  useFailSafeInView,
  useIsDesktopInteractive,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import { SectionHeading } from './SectionHeading';

interface JourneyProps {
  onOpenCertificate?: (credential: CredentialItem) => void;
}

function JourneyRow({
  item,
  isLeft,
  onOpenCertificate,
}: {
  item: JourneyItem;
  isLeft: boolean;
  onOpenCertificate?: (credential: CredentialItem) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(rowRef);
  const prefersReducedMotion = useReducedMotion();
  const isDesktopInteractive = useIsDesktopInteractive();

  const isInternship = item.type === 'internship';
  const matchedCert = item.certificateId
    ? portfolioData.credentials.items.find((c) => c.id === item.certificateId)
    : undefined;

  const slideInitial = prefersReducedMotion
    ? false
    : isDesktopInteractive
    ? { opacity: 0, x: isLeft ? -24 : 24 }
    : { opacity: 0, y: 18 };

  return (
    <div
      ref={rowRef}
      className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-start pl-11 md:pl-0"
    >
      {/* Timeline Node Dot with Pulse Ring on Reveal */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }}
        animate={isVisible ? { scale: 1, opacity: 1 } : undefined}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        onViewportEnter={markVisible}
        transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
        className="absolute left-4 md:left-1/2 top-7 -translate-x-1/2 flex items-center justify-center"
      >
        {!prefersReducedMotion && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0.7 }}
            animate={isVisible ? { scale: 2.2, opacity: 0 } : undefined}
            whileInView={{ scale: 2.2, opacity: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.85, delay: 0.1, ease: MOTION_EASE }}
            className="absolute h-3.5 w-3.5 rounded-full border border-[#9186CE]"
          />
        )}
        <span
          className={`relative h-3.5 w-3.5 rounded-full border-2 ${
            isInternship && item.isCurrent
              ? 'border-[#9186CE] bg-[#9186CE] shadow-[0_0_14px_rgba(145,134,206,0.8)]'
              : isInternship
              ? 'border-[#9186CE] bg-[#0B0A10]'
              : 'border-white/35 bg-[#0B0A10]'
          }`}
        />
      </motion.div>

      {/* Card Placement */}
      <motion.div
        initial={slideInitial}
        animate={isVisible ? { opacity: 1, x: 0, y: 0 } : undefined}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={VIEWPORT_ONCE}
        onViewportEnter={markVisible}
        transition={{
          duration: MOTION_DURATION.medium,
          delay: 0.06,
          ease: MOTION_EASE,
        }}
        className={isLeft ? 'md:col-start-1 md:pr-6' : 'md:col-start-2 md:pl-6'}
      >
        <article
          className={`rounded-xl border p-6 sm:p-7 transition-all duration-200 ${
            isInternship
              ? 'border-[#9186CE]/55 bg-[#14121C] shadow-[0_0_32px_-12px_rgba(145,134,206,0.22)] hover:border-[#9186CE]'
              : 'border-white/12 bg-[#14121C]/75 hover:border-white/25'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9186CE] tabular-nums">
              {item.period}
            </span>

            {isInternship && item.isCurrent && (
              <span className="relative inline-flex items-center rounded-sm border border-[#9186CE]/45 bg-[#9186CE]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D8D3F5]">
                {!prefersReducedMotion && (
                  <span
                    aria-hidden="true"
                    className="current-badge-glow pointer-events-none absolute -inset-1 rounded-sm bg-[#9186CE]/30 blur-sm -z-10"
                  />
                )}
                CURRENT
              </span>
            )}
          </div>

          <h3 className="mt-3 font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            {item.role}
          </h3>

          <p className="mt-1 text-xs sm:text-sm font-medium text-[#A6A2B5]">
            {item.organization}
          </p>

          <p className="mt-3.5 text-sm leading-relaxed text-[#A6A2B5]">
            {item.description}
          </p>

          {(matchedCert || item.comingSoon) && (
            <div className="mt-4 border-t border-white/10 pt-3.5">
              {matchedCert && onOpenCertificate ? (
                <button
                  type="button"
                  onClick={() => onOpenCertificate(matchedCert)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-[#0B0A10]/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#9186CE] hover:text-[#9186CE] cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5" />
                  View Certificate
                </button>
              ) : (
                <span className="text-[11px] font-medium italic text-[#A6A2B5]">
                  Certificate coming soon
                </span>
              )}
            </div>
          )}
        </article>
      </motion.div>
    </div>
  );
}

export default function Journey({ onOpenCertificate }: JourneyProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 75%'],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section id="experience" className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading
          outlined={portfolioData.journey.headingOutlined}
          solid={portfolioData.journey.headingSolid}
        />

        <div ref={containerRef} className="relative mt-14 sm:mt-16 overflow-x-clip">
          {/* Background Static Rail */}
          <div
            aria-hidden="true"
            className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-white/10"
          />

          {/* Scroll-Drawn Glowing Violet Line */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleY: prefersReducedMotion ? 1 : scaleY,
              transformOrigin: 'top',
            }}
            className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#9186CE] via-[#9186CE] to-[#9186CE]/20 shadow-[0_0_16px_rgba(145,134,206,0.6)]"
          />

          <div className="space-y-10 md:space-y-12">
            {portfolioData.journey.items.map((item, idx) => (
              <JourneyRow
                key={item.id}
                item={item}
                isLeft={idx % 2 === 0}
                onOpenCertificate={onOpenCertificate}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
