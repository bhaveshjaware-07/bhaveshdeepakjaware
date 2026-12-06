import { Fragment, useEffect, useMemo, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight, Download, Mail } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  useIsDesktopInteractive,
} from '@/lib/motion';
import { MagneticWrapper } from './MotionPrimitives';

interface HeroProps {
  ready?: boolean;
}

export function Hero({ ready = true }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktopInteractive = useIsDesktopInteractive();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(45);

  const parallaxX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const parallaxY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothGlowX = useSpring(glowX, { stiffness: 90, damping: 22 });
  const smoothGlowY = useSpring(glowY, { stiffness: 90, damping: 22 });

  const [cursorPercent, setCursorPercent] = useState({ x: 50, y: 45 });
  const [activeDisciplineIndex, setActiveDisciplineIndex] = useState(0);

  const disciplineTokens = useMemo(
    () => portfolioData.hero.disciplines.split(' · ').map((item) => item.trim()),
    []
  );

  // Rotating highlight across subline terms
  useEffect(() => {
    if (prefersReducedMotion || disciplineTokens.length <= 1) return;
    const interval = window.setInterval(() => {
      setActiveDisciplineIndex((prev) => (prev + 1) % disciplineTokens.length);
    }, 1800);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion, disciplineTokens.length]);

  useEffect(() => {
    if (!isDesktopInteractive) return;
    const unsubX = smoothGlowX.on('change', (latest) => {
      setCursorPercent((prev) => ({ ...prev, x: latest }));
    });
    const unsubY = smoothGlowY.on('change', (latest) => {
      setCursorPercent((prev) => ({ ...prev, y: latest }));
    });
    return () => {
      unsubX();
      unsubY();
    };
  }, [isDesktopInteractive, smoothGlowX, smoothGlowY]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktopInteractive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    mouseX.set((relX - 0.5) * -22);
    mouseY.set((relY - 0.5) * -14);
    glowX.set(relX * 100);
    glowY.set(relY * 100);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const scrollToContact = () => {
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const outlinedWords = portfolioData.hero.headlineOutlined.split(' ');
  const line1Words = portfolioData.hero.headlineSolidLine1.split(' ');
  const line2Words = portfolioData.hero.headlineSolidLine2.split(' ');

  const animateState = ready ? 'visible' : 'hidden';

  return (
    <section
      id="hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen w-full overflow-hidden bg-[#0B0A10] pt-20 lg:pt-0"
    >
      {/* Breathing Ambient Violet Spotlight (8s opacity loop) */}
      <div
        aria-hidden="true"
        className="spotlight-breath pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 38%, rgba(145, 134, 206, 0.11) 0%, transparent 48%)',
        }}
      />

      {/* Interactive Cursor Glow (desktop fine pointer >=1024px + no reduced motion) */}
      {isDesktopInteractive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(560px circle at ${cursorPercent.x}% ${cursorPercent.y}%, rgba(145, 134, 206, 0.12), transparent 65%)`,
          }}
        />
      )}

      {/* Desktop Composition Container */}
      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] lg:min-h-screen max-w-[1440px] flex-col justify-between px-5 sm:px-8 lg:px-14 pt-6 lg:pt-24 pb-8 lg:pb-10">
        {/* Main Hero Stage */}
        <div className="relative my-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0 lg:pt-6">
          {/* Left Content Column */}
          <div className="relative lg:col-span-8 xl:col-span-7 flex flex-col items-start">
            {/* Status Badge */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              className="relative z-30 mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-[#14121C]/90 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                {!prefersReducedMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#E6E4F0]">
                {portfolioData.hero.statusBadge}
              </span>
            </motion.div>

            {/* Layered Editorial Headline with Masked Word Reveals */}
            <h1 className="relative w-full select-none uppercase">
              <span className="sr-only">
                {portfolioData.brand.name} — {portfolioData.hero.headlineOutlined}{' '}
                {portfolioData.hero.headlineSolidLine1} {portfolioData.hero.headlineSolidLine2}
              </span>

              {/* Line 1 OUTLINED ("I BUILD"): sits at z-10 behind suit shoulder */}
              <span
                aria-hidden="true"
                className="relative z-10 flex flex-wrap gap-x-[0.28em] font-outline text-[clamp(2.35rem,7.3vw,6.35rem)] leading-[1.02] tracking-[0.04em] lg:w-[130%] xl:w-[138%] lg:whitespace-nowrap"
              >
                {outlinedWords.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="inline-block overflow-hidden pt-0.5 pb-1.5">
                    <motion.span
                      initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
                      animate={
                        animateState === 'visible'
                          ? { y: '0%', opacity: 1 }
                          : { y: '108%', opacity: 0 }
                      }
                      transition={{
                        duration: MOTION_DURATION.medium,
                        delay: idx * MOTION_STAGGER,
                        ease: MOTION_EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>

              {/* Line 2 SOLID ("SMART THINGS"): sits at z-30 in front of portrait */}
              <span
                aria-hidden="true"
                className="relative z-30 mt-1 flex flex-wrap gap-x-[0.26em] font-display font-extrabold text-[clamp(2rem,5.2vw,4.5rem)] leading-[1.04] tracking-[-0.025em] text-white"
              >
                {line1Words.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="inline-block overflow-hidden pt-0.5 pb-1.5">
                    <motion.span
                      initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
                      animate={
                        animateState === 'visible'
                          ? { y: '0%', opacity: 1 }
                          : { y: '108%', opacity: 0 }
                      }
                      transition={{
                        duration: MOTION_DURATION.medium,
                        delay: 0.14 + idx * MOTION_STAGGER,
                        ease: MOTION_EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>

              {/* Line 3 SOLID ("WITH AI"): sits at z-30 */}
              <span
                aria-hidden="true"
                className="relative z-30 mt-0.5 flex flex-wrap gap-x-[0.26em] font-display font-extrabold text-[clamp(2rem,5.2vw,4.5rem)] leading-[1.04] tracking-[-0.025em] text-white"
              >
                {line2Words.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="inline-block overflow-hidden pt-0.5 pb-1.5">
                    <motion.span
                      initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
                      animate={
                        animateState === 'visible'
                          ? { y: '0%', opacity: 1 }
                          : { y: '108%', opacity: 0 }
                      }
                      transition={{
                        duration: MOTION_DURATION.medium,
                        delay: 0.28 + idx * MOTION_STAGGER,
                        ease: MOTION_EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
            </h1>

            {/* Wide-Tracked Disciplines Line with Rotating Highlight */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{
                duration: MOTION_DURATION.fast,
                delay: 0.38,
                ease: MOTION_EASE,
              }}
              className="relative z-30 mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em]"
            >
              {disciplineTokens.map((token, idx) => {
                const isHighlighted = !prefersReducedMotion && idx === activeDisciplineIndex;
                return (
                  <Fragment key={token}>
                    <span
                      className={`transition-colors duration-500 ${
                        isHighlighted ? 'text-white' : 'text-[#9186CE]'
                      }`}
                    >
                      {token}
                    </span>
                    {idx < disciplineTokens.length - 1 && (
                      <span aria-hidden="true" className="text-[#6E6A7D]">
                        ·
                      </span>
                    )}
                  </Fragment>
                );
              })}
            </motion.p>

            {/* One-line Identity Statement */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{
                duration: MOTION_DURATION.fast,
                delay: 0.44,
                ease: MOTION_EASE,
              }}
              className="relative z-30 mt-2.5 max-w-lg text-sm sm:text-base leading-relaxed text-[#A6A2B5]"
            >
              <span className="font-semibold text-white">{portfolioData.brand.name}</span> —{' '}
              {portfolioData.hero.statement}
            </motion.p>

            {/* Staggered Primary & Secondary Action Buttons (Magnetic on Desktop) */}
            <div className="relative z-30 mt-6 flex flex-wrap items-center gap-3.5">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{
                  duration: MOTION_DURATION.fast,
                  delay: 0.5,
                  ease: MOTION_EASE,
                }}
              >
                <MagneticWrapper>
                  <a
                    href={portfolioData.hero.resumeUrl}
                    download="Bhavesh_Jaware_Resume.pdf"
                    className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Resume
                  </a>
                </MagneticWrapper>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{
                  duration: MOTION_DURATION.fast,
                  delay: 0.5 + MOTION_STAGGER,
                  ease: MOTION_EASE,
                }}
              >
                <MagneticWrapper>
                  <a
                    href={portfolioData.hero.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-[#0B0A10]/60 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm hover:border-[#9186CE] hover:text-[#9186CE] transition-colors duration-200 whitespace-nowrap shrink-0"
                  >
                    View GitHub
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </MagneticWrapper>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{
                  duration: MOTION_DURATION.fast,
                  delay: 0.5 + MOTION_STAGGER * 2,
                  ease: MOTION_EASE,
                }}
              >
                <MagneticWrapper>
                  <button
                    type="button"
                    onClick={scrollToContact}
                    className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-[#0B0A10]/60 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm hover:border-[#9186CE] hover:text-[#9186CE] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Contact Me
                  </button>
                </MagneticWrapper>
              </motion.div>
            </div>
          </div>

          {/* Mobile / Tablet Portrait (simple fade-up, no tilt/parallax) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: MOTION_DURATION.medium, delay: 0.14, ease: MOTION_EASE }}
            className="relative z-20 mt-2 flex justify-center lg:hidden"
          >
            <div className="relative w-full max-w-[340px] h-[360px] sm:h-[430px] flex items-end justify-center">
              <div
                aria-hidden="true"
                className="spotlight-breath pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, rgba(145, 134, 206, 0.28) 0%, rgba(110, 102, 165, 0.12) 45%, transparent 72%)',
                }}
              />
              <img
                src={portfolioData.hero.portraitSrc}
                alt={portfolioData.hero.portraitAlt}
                referrerPolicy="no-referrer"
                className="hero-portrait-treatment relative z-10 h-full w-auto object-contain object-bottom scale-[1.18] origin-bottom"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-[#0B0A10] via-[#0B0A10]/75 to-transparent"
              />
            </div>
          </motion.div>
        </div>

        {/* Bottom-Left Two X-Marked Blurbs */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: MOTION_DURATION.fast, delay: 0.64, ease: MOTION_EASE }}
          className="relative z-30 mt-6 lg:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 max-w-xl"
        >
          {portfolioData.hero.blurbs.map((blurb) => (
            <div key={blurb.title} className="flex flex-col items-start">
              <span
                aria-hidden="true"
                className="mb-2 inline-block font-display text-xs font-extrabold text-white/90"
              >
                ×
              </span>
              <h2 className="text-xs font-semibold tracking-wide text-white">{blurb.title}</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-[#6E6A7D]">
                {blurb.description}
              </p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Desktop Right-Anchored Portrait (slide from right + soft scale, mouse parallax on desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex absolute right-[4%] xl:right-[7%] bottom-0 z-20 w-[54%] max-w-[780px] h-[94vh] items-end justify-center"
      >
        {/* Slow Breathing Violet Spotlight Behind Subject (8s loop) */}
        <div
          className="spotlight-breath absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 52% 45%, rgba(145, 134, 206, 0.28) 0%, rgba(110, 102, 165, 0.14) 42%, transparent 70%)',
          }}
        />

        <motion.div
          style={isDesktopInteractive ? { x: parallaxX, y: parallaxY } : undefined}
          initial={prefersReducedMotion ? false : { opacity: 0, x: 42, scale: 0.96 }}
          animate={
            ready
              ? { opacity: 1, x: 0, scale: 1 }
              : { opacity: 0, x: 42, scale: 0.96 }
          }
          transition={{ duration: MOTION_DURATION.medium, delay: 0.16, ease: MOTION_EASE }}
          className="relative flex h-full w-full items-end justify-center"
        >
          <img
            src={portfolioData.hero.portraitSrc}
            alt={portfolioData.hero.portraitAlt}
            referrerPolicy="no-referrer"
            className="hero-portrait-treatment relative z-10 h-full w-auto max-w-none object-contain object-bottom scale-[1.24] origin-bottom"
          />
        </motion.div>

        {/* Soft Bottom Hip-Crop Fade */}
        <div className="absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-[#0B0A10] via-[#0B0A10]/75 to-transparent" />
      </div>

      {/* Right Edge Vertical Rotated CONTACT Label */}
      <button
        type="button"
        onClick={scrollToContact}
        aria-label="Scroll to contact section"
        className="hidden md:flex fixed lg:absolute right-3 sm:right-5 lg:right-7 top-1/2 -translate-y-1/2 z-30 items-center justify-center py-4 px-2 cursor-pointer group"
      >
        <span
          className="font-outline-subtle text-xs sm:text-sm tracking-[0.28em] uppercase transition-all duration-200 group-hover:opacity-100"
          style={{
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
          }}
        >
          CONTACT
        </span>
      </button>
    </section>
  );
}
