import { useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { portfolioData } from '@/data/portfolio';

export default function MarqueeStrip() {
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const velocityBoost = useTransform(smoothVelocity, [-1800, 0, 1800], [2.4, 0, 2.4]);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion || hovered) return;
    const boost = Math.abs(velocityBoost.get());
    // Base speed in % per second (loops smoothly across -50% duplicate)
    const speedPerSec = 2.6 + boost;
    let next = baseX.get() - (speedPerSec * delta) / 1000;
    if (next <= -50) {
      next += 50;
    }
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (val) => `${val}%`);
  const line = portfolioData.marqueeItems.join('  •  ') + '  •  ';

  return (
    <div
      aria-label="Core areas of expertise"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative overflow-hidden border-y border-white/12 bg-[#0B0A10] py-6 sm:py-8 select-none"
    >
      <motion.div
        ref={trackRef}
        style={prefersReducedMotion ? undefined : { x: xPercent }}
        className="flex w-max items-center"
      >
        <span className="font-outline text-xl sm:text-3xl tracking-[0.14em] whitespace-nowrap pr-6">
          {line}
        </span>
        <span
          aria-hidden="true"
          className="font-outline text-xl sm:text-3xl tracking-[0.14em] whitespace-nowrap pr-6"
        >
          {line}
        </span>
      </motion.div>
    </div>
  );
}
