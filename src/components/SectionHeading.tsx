import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  MOTION_DURATION,
  MOTION_EASE,
  useFailSafeInView,
  VIEWPORT_ONCE,
} from '@/lib/motion';

interface SectionHeadingProps {
  outlined: string;
  solid: string;
  align?: 'left' | 'center';
  size?: 'default' | 'huge';
}

export function SectionHeading({
  outlined,
  solid,
  align = 'left',
  size = 'default',
}: SectionHeadingProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(containerRef);

  const isCenter = align === 'center';
  const isHuge = size === 'huge';
  const sizeClasses = isHuge
    ? 'text-[clamp(2.25rem,6vw,5.25rem)] leading-[1.12]'
    : 'text-[clamp(1.85rem,4vw,3.35rem)] leading-[1.14]';

  const solidChars = Array.from(solid);

  return (
    <div ref={containerRef} className={isCenter ? 'text-center' : 'text-left'}>
      <h2
        className={`flex flex-wrap items-baseline gap-x-4 gap-y-1 uppercase ${
          isCenter ? 'justify-center' : 'justify-start'
        } ${sizeClasses}`}
        style={{ textWrap: 'balance' }}
      >
        {/* Outlined Word: Always visible, never hidden at opacity 0 */}
        <span className="inline-block font-outline tracking-[0.04em] leading-[1.14]">
          {outlined}
        </span>

        {/* Solid Word: Simple masked slide-up reveal with generous vertical padding */}
        {isHuge ? (
          <span
            aria-label={solid}
            className="inline-flex flex-wrap overflow-hidden pt-1 pb-3 font-display font-extrabold tracking-[-0.02em] leading-[1.12] text-white"
          >
            {solidChars.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                animate={isVisible ? { y: '0%', opacity: 1 } : undefined}
                whileInView={{ y: '0%', opacity: 1 }}
                viewport={VIEWPORT_ONCE}
                onViewportEnter={idx === 0 ? markVisible : undefined}
                transition={{
                  duration: MOTION_DURATION.fast,
                  delay: Math.min(0.06 + idx * 0.03, 0.38),
                  ease: MOTION_EASE,
                }}
                className="inline-block"
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </span>
        ) : (
          <span className="inline-block overflow-hidden pt-1 pb-3 leading-[1.14]">
            <motion.span
              initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
              animate={isVisible ? { y: '0%', opacity: 1 } : undefined}
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={VIEWPORT_ONCE}
              onViewportEnter={markVisible}
              transition={{
                duration: MOTION_DURATION.medium,
                delay: 0.06,
                ease: MOTION_EASE,
              }}
              className="inline-block font-display font-extrabold tracking-[-0.02em] leading-[1.14] text-white"
            >
              {solid}
            </motion.span>
          </span>
        )}
      </h2>

      {/* Thin Line Drawing Under Heading (scaleX transform only) */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { scaleX: 0 }}
        animate={isVisible ? { scaleX: 1 } : undefined}
        whileInView={{ scaleX: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{
          duration: MOTION_DURATION.medium,
          delay: 0.14,
          ease: MOTION_EASE,
        }}
        style={{ transformOrigin: isCenter ? '50% 50%' : '0% 50%' }}
        className={`mt-3 h-[1px] w-28 sm:w-44 bg-gradient-to-r from-[#9186CE] via-white/35 to-transparent ${
          isCenter ? 'mx-auto' : ''
        }`}
      />
    </div>
  );
}
