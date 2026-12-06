import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { portfolioData, SkillGroup, SkillItem } from '@/data/portfolio';
import {
  MOTION_EASE,
  useIsDesktopInteractive,
} from '@/lib/motion';
import { SectionHeading } from './SectionHeading';

const FOCUS_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

const CHIP_POP_ANIMATE = { scale: [0.9, 1], opacity: 1 };
const CHIP_IDLE_ANIMATE = { scale: 1, opacity: 1 };

function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

function SkillChip({
  skill,
  skillIdx,
  isCardFocused,
  isOpen,
  onToggle,
  onOpenHover,
  onClose,
}: {
  skill: SkillItem;
  skillIdx: number;
  isCardFocused: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onOpenHover: () => void;
  onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktopInteractive = useIsDesktopInteractive();
  const hasProof = Boolean(skill.proof && skill.proof.length > 0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [alignRight, setAlignRight] = useState(false);

  const updateAlignment = () => {
    const el = wrapperRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    setAlignRight(rect.left + 288 > window.innerWidth - 16);
  };

  const enlargeChip = isCardFocused && !prefersReducedMotion;

  const chipVisualClasses = `group/chip relative inline-flex items-center overflow-hidden rounded-md border border-white/12 bg-[#0B0A10]/85 font-medium text-[#E4E2EE] transition-[padding,font-size,border-color,color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#9186CE]/75 hover:text-white hover:shadow-[0_0_22px_-6px_rgba(145,134,206,0.55)] ${
    enlargeChip
      ? 'px-4 py-2.5 text-[0.7875rem] sm:text-[0.91875rem]'
      : 'px-3.5 py-2 text-xs sm:text-sm'
  }`;

  const chipAnimate =
    isCardFocused && !prefersReducedMotion ? CHIP_POP_ANIMATE : CHIP_IDLE_ANIMATE;

  const chipTransition =
    isCardFocused && !prefersReducedMotion
      ? {
          duration: 0.28,
          delay: skillIdx * 0.04,
          ease: MOTION_EASE,
        }
      : { duration: prefersReducedMotion ? 0 : 0.2, ease: MOTION_EASE };

  if (!hasProof) {
    return (
      <motion.span
        initial={false}
        animate={chipAnimate}
        transition={chipTransition}
        onClick={(e) => e.stopPropagation()}
        className={chipVisualClasses}
      >
        {!prefersReducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-md bg-radial from-[#9186CE]/35 via-[#9186CE]/10 to-transparent opacity-0 scale-50 transition-all duration-300 group-hover/chip:opacity-100 group-hover/chip:scale-150"
          />
        )}
        <span className="relative z-10">{skill.name}</span>
      </motion.span>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="relative inline-block"
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={
        isDesktopInteractive
          ? () => {
              updateAlignment();
              onOpenHover();
            }
          : undefined
      }
      onMouseLeave={isDesktopInteractive ? onClose : undefined}
    >
      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          updateAlignment();
          onToggle();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.stopPropagation();
          }
        }}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        initial={false}
        animate={chipAnimate}
        transition={chipTransition}
        className={`${chipVisualClasses} cursor-pointer ${
          isOpen ? 'border-[#9186CE] text-white shadow-[0_0_22px_-6px_rgba(145,134,206,0.55)]' : ''
        }`}
      >
        {!prefersReducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-md bg-radial from-[#9186CE]/35 via-[#9186CE]/10 to-transparent opacity-0 scale-50 transition-all duration-300 group-hover/chip:opacity-100 group-hover/chip:scale-150"
          />
        )}
        <span className="relative z-10">{skill.name}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && skill.proof && (
          <motion.div
            role="dialog"
            aria-label={`Where ${skill.name} is used`}
            onClick={(e) => e.stopPropagation()}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: MOTION_EASE }}
            className={`absolute top-full z-40 mt-2 w-64 sm:w-72 max-w-[calc(100vw-2.5rem)] rounded-xl border border-[#9186CE]/45 bg-[#14121C]/98 p-3.5 shadow-2xl backdrop-blur-md ${
              alignRight ? 'right-0' : 'left-0'
            }`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9186CE]">
              Used in
            </p>
            <ul className="mt-2 space-y-1.5">
              {skill.proof.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-snug text-[#E4E2EE]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#9186CE]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SkillGroupCard({
  group,
  groupIdx,
  isFocused,
  isAnyFocused,
  isDesktopViewport,
  isDesktopInteractive,
  openKey,
  setOpenKey,
  onSelect,
  registerRef,
}: {
  group: SkillGroup;
  groupIdx: number;
  isFocused: boolean;
  isAnyFocused: boolean;
  isDesktopViewport: boolean;
  isDesktopInteractive: boolean;
  openKey: string | null;
  setOpenKey: (key: string | null) => void;
  onSelect: () => void;
  registerRef: (el: HTMLDivElement | null) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isDimmed = isAnyFocused && !isFocused;

  const hasOpenPopover = openKey?.startsWith(`${group.category}-`) ?? false;

  // Keep scaled box inside grid/viewport margins on desktop
  const colIndex = groupIdx % 3;
  const originClass = !isDesktopViewport
    ? 'origin-center'
    : colIndex === 0
      ? 'origin-left'
      : colIndex === 2
        ? 'origin-right'
        : 'origin-center';

  const cardAnimate = prefersReducedMotion
    ? {
        scale: 1,
        y: 0,
        opacity: isDimmed ? 0.5 : 1,
        filter: 'blur(0px) brightness(1)',
      }
    : isFocused
      ? isDesktopViewport
        ? {
            scale: 1.08,
            y: -8,
            opacity: 1,
            filter: 'blur(0px) brightness(1)',
          }
        : {
            scale: 1.03,
            y: 0,
            opacity: 1,
            filter: 'blur(0px) brightness(1)',
          }
      : isDimmed
        ? isDesktopViewport
          ? {
              scale: 0.94,
              y: 0,
              opacity: 0.35,
              filter: 'blur(3px) brightness(0.8)',
            }
          : {
              scale: 1,
              y: 0,
              opacity: 0.5,
              filter: 'blur(0px) brightness(1)',
            }
        : {
            scale: 1,
            y: 0,
            opacity: 1,
            filter: 'blur(0px) brightness(1)',
          };

  const canHoverPreview = isDesktopInteractive && !isAnyFocused && !prefersReducedMotion;

  return (
    <motion.div
      ref={registerRef}
      data-skill-card={group.category}
      role="button"
      tabIndex={0}
      aria-expanded={isFocused}
      aria-label={`${group.category} skills`}
      initial={false}
      animate={cardAnimate}
      whileHover={canHoverPreview ? { y: -4 } : undefined}
      transition={prefersReducedMotion ? { duration: 0 } : FOCUS_SPRING}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget && (e.target as HTMLElement).closest('button, [role="dialog"]')) {
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onSelect();
        }
      }}
      className={`relative rounded-xl border bg-[#14121C] p-6 sm:p-7 text-left cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#9186CE] focus-visible:outline-offset-4 transition-[border-color,box-shadow] duration-300 ${originClass} ${
        isFocused
          ? 'z-30 border-[#9186CE] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85),0_0_40px_-6px_rgba(145,134,206,0.55)]'
          : hasOpenPopover
            ? 'z-30 border-white/15'
            : isDimmed
              ? 'z-20 border-white/10'
              : canHoverPreview
                ? 'z-10 border-white/12 hover:border-[#9186CE]/55 hover:shadow-[0_14px_32px_-12px_rgba(145,134,206,0.3)]'
                : 'z-10 border-white/12'
      }`}
    >
      <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9186CE]">
        {group.category}
      </h3>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {group.items.map((skill, skillIdx) => {
          const key = `${group.category}-${skill.name}`;
          const isOpen = openKey === key;
          return (
            <SkillChip
              key={skill.name}
              skill={skill}
              skillIdx={skillIdx}
              isCardFocused={isFocused}
              isOpen={isOpen}
              onToggle={() => setOpenKey(isOpen ? null : key)}
              onOpenHover={() => setOpenKey(key)}
              onClose={() => setOpenKey(openKey === key ? null : openKey)}
            />
          );
        })}
      </div>
    </motion.div>
  );
}

export default function Skills() {
  const prefersReducedMotion = useReducedMotion();
  const isDesktopViewport = useIsDesktopViewport();
  const isDesktopInteractive = useIsDesktopInteractive();

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const lastFocusedIdRef = useRef<string | null>(null);

  const closeFocus = useCallback((restoreFocus = false) => {
    const prevId = lastFocusedIdRef.current;
    setFocusedId(null);
    setOpenKey(null);
    setAnnouncement(prevId ? `${prevId} skills focus closed.` : '');
    if (restoreFocus && prevId) {
      window.requestAnimationFrame(() => {
        cardRefs.current[prevId]?.focus({ preventScroll: true });
      });
    }
  }, []);

  const handleSelectCard = useCallback(
    (category: string) => {
      setOpenKey(null);
      if (focusedId === category) {
        lastFocusedIdRef.current = category;
        closeFocus(false);
        return;
      }
      lastFocusedIdRef.current = category;
      setFocusedId(category);
      setAnnouncement(`${category} skills focused. Press Escape or click outside to reset.`);

      if (!isDesktopViewport) {
        window.requestAnimationFrame(() => {
          const el = cardRefs.current[category];
          if (!el) return;
          const rect = el.getBoundingClientRect();
          if (rect.top < 88 || rect.bottom > window.innerHeight - 32) {
            el.scrollIntoView({
              behavior: prefersReducedMotion ? 'auto' : 'smooth',
              block: 'center',
            });
          }
        });
      }
    },
    [closeFocus, focusedId, isDesktopViewport, prefersReducedMotion]
  );

  // Escape & outside-click handling for focused card and chip popovers
  useEffect(() => {
    if (!focusedId && !openKey) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openKey) {
        e.stopPropagation();
        setOpenKey(null);
        return;
      }
      if (focusedId) {
        e.preventDefault();
        closeFocus(true);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (
        openKey &&
        !target.closest('[aria-haspopup="dialog"]') &&
        !target.closest('[role="dialog"]')
      ) {
        setOpenKey(null);
      }

      if (focusedId && !target.closest('[data-skill-card]')) {
        const clickedOutsideInteractive =
          sectionRef.current &&
          !sectionRef.current.contains(target) &&
          Boolean(target.closest('a, button, input, select, textarea, [role="button"]'));
        closeFocus(!clickedOutsideInteractive);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [closeFocus, focusedId, openKey]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      onClick={() => {
        if (focusedId) closeFocus(true);
      }}
      className={`relative py-24 sm:py-32 px-5 sm:px-8 lg:px-14 ${
        focusedId ? 'z-30' : 'z-10'
      }`}
    >
      {/* Screen-reader live region for focus state changes */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Soft dark overlay behind focused box */}
      <AnimatePresence>
        {focusedId && (
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? { opacity: 0.5 } : { opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: MOTION_EASE }}
            onClick={(e) => {
              e.stopPropagation();
              closeFocus(true);
            }}
            className="fixed inset-0 z-10 bg-black"
          />
        )}
      </AnimatePresence>

      <div className="relative mx-auto max-w-[1440px]">
        <div className="relative z-0">
          <SectionHeading
            outlined={portfolioData.skills.headingOutlined}
            solid={portfolioData.skills.headingSolid}
          />
        </div>

        <div className="relative z-20 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {portfolioData.skills.groups.map((group, groupIdx) => (
            <SkillGroupCard
              key={group.category}
              group={group}
              groupIdx={groupIdx}
              isFocused={focusedId === group.category}
              isAnyFocused={focusedId !== null}
              isDesktopViewport={isDesktopViewport}
              isDesktopInteractive={isDesktopInteractive}
              openKey={openKey}
              setOpenKey={setOpenKey}
              onSelect={() => handleSelectCard(group.category)}
              registerRef={(el) => {
                cardRefs.current[group.category] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
