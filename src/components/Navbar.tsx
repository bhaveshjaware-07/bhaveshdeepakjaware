import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { Linkedin, Menu, Search, X } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { MOTION_DURATION, MOTION_EASE, useIsDesktopInteractive } from '@/lib/motion';

interface NavbarProps {
  activeSection: string;
  onOpenSearch: () => void;
  onNavigate?: (href: string) => void;
}

export function Navbar({ activeSection, onOpenSearch, onNavigate }: NavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktopInteractive = useIsDesktopInteractive();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [menuHoveredId, setMenuHoveredId] = useState<string | null>(null);
  const [pendingActiveId, setPendingActiveId] = useState<string | null>(null);
  const [clickPulse, setClickPulse] = useState<{ id: string; key: number } | null>(null);

  const pendingTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const pointerDownNavIdRef = useRef<string | null>(null);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);

    if (prefersReducedMotion || menuOpen) {
      setHidden(false);
      return;
    }

    if (latest <= 96) {
      setHidden(false);
    } else if (latest > previous && latest - previous > 4) {
      setHidden(true);
    } else if (previous - latest > 4) {
      setHidden(false);
    }
  });

  useEffect(() => {
    if (pendingActiveId && activeSection === pendingActiveId) {
      setPendingActiveId(null);
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
    }
  }, [activeSection, pendingActiveId]);

  useEffect(() => {
    return () => {
      if (pendingTimerRef.current !== null) window.clearTimeout(pendingTimerRef.current);
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      setMenuHoveredId(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const displayedActiveId = pendingActiveId ?? activeSection;

  const triggerClickAnimation = (id: string) => {
    setPendingActiveId(id);
    if (pendingTimerRef.current !== null) window.clearTimeout(pendingTimerRef.current);
    pendingTimerRef.current = window.setTimeout(() => {
      setPendingActiveId(null);
      pendingTimerRef.current = null;
    }, 950);

    if (!prefersReducedMotion) {
      const pulseKey = Date.now();
      setClickPulse({ id, key: pulseKey });
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = window.setTimeout(() => {
        setClickPulse((prev) => (prev?.key === pulseKey ? null : prev));
        pulseTimerRef.current = null;
      }, 450);
    }
  };

  const navigateByHrefAndId = (href: string, id?: string) => {
    if (id) {
      triggerClickAnimation(id);
    }
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate(href);
      return;
    }
    const cleanId = href.replace('#', '');
    const target = document.getElementById(cleanId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    id?: string
  ) => {
    e.preventDefault();
    navigateByHrefAndId(href, id);
  };

  const handleNavPointerTrack = (e: React.PointerEvent<HTMLElement>) => {
    if (!isDesktopInteractive) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const linkEl = el?.closest<HTMLElement>('[data-nav-id]');
    if (linkEl?.dataset.navId) {
      setHoveredId(linkEl.dataset.navId);
    }
  };

  const handleNavPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const startId = pointerDownNavIdRef.current;
    pointerDownNavIdRef.current = null;
    if (!startId) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const linkEl = el?.closest<HTMLElement>('[data-nav-id]');
    const endId = linkEl?.dataset.navId;
    if (endId && endId !== startId) {
      const targetLink = portfolioData.navLinks.find((item) => item.id === endId);
      if (targetLink) {
        navigateByHrefAndId(targetLink.href, targetLink.id);
      }
    }
  };

  const handleMenuPointerTrack = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const linkEl = el?.closest<HTMLElement>('[data-menu-nav-id]');
    if (linkEl?.dataset.menuNavId) {
      setMenuHoveredId(linkEl.dataset.menuNavId);
    }
  };

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#0B0A10]/85 backdrop-blur-md border-b border-white/[0.08]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 md:h-20 max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-14">
          {/* Left Logo */}
          <motion.a
            href="#hero"
            draggable={false}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            onClick={(e) => {
              e.preventDefault();
              setPendingActiveId('hero');
              if (onNavigate) {
                onNavigate('#hero');
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="font-display text-xl md:text-2xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#9186CE] transition-colors"
            aria-label="Bhavesh Jaware Home"
          >
            {portfolioData.brand.logo}
          </motion.a>

          {/* Center-Left Nav Links: Clean Boxless Editorial Links with Gliding Glow Underlines */}
          <LayoutGroup id="desktop-primary-nav">
            <nav
              aria-label="Primary navigation"
              onPointerMove={handleNavPointerTrack}
              onPointerUp={handleNavPointerUp}
              onPointerCancel={() => {
                pointerDownNavIdRef.current = null;
              }}
              onPointerLeave={() => {
                pointerDownNavIdRef.current = null;
                setHoveredId(null);
              }}
              className="hidden lg:flex items-center gap-2 xl:gap-3"
            >
              {portfolioData.navLinks.map((link) => {
                const isActive = displayedActiveId === link.id;
                const isHovered = hoveredId === link.id;
                const isPulsing = clickPulse?.id === link.id;

                return (
                  <motion.a
                    key={link.id}
                    data-nav-id={link.id}
                    href={link.href}
                    draggable={false}
                    onPointerDown={() => {
                      pointerDownNavIdRef.current = link.id;
                    }}
                    onMouseEnter={() => isDesktopInteractive && setHoveredId(link.id)}
                    onFocus={() => isDesktopInteractive && setHoveredId(link.id)}
                    onBlur={() => setHoveredId((prev) => (prev === link.id ? null : prev))}
                    onClick={(e) => handleLinkClick(e, link.href, link.id)}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 28 }}
                    className={`relative px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.2em] whitespace-nowrap shrink-0 select-none transition-colors duration-200 ${
                      isActive || isHovered ? 'text-white' : 'text-[#A6A2B5]'
                    }`}
                  >
                    {/* Boxless Ambient Hover Glow + Gliding Hairline Underline */}
                    {isDesktopInteractive && isHovered && (
                      <motion.span
                        layoutId="nav-hover-line"
                        transition={{
                          type: 'spring',
                          stiffness: 440,
                          damping: 32,
                          mass: 0.65,
                        }}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-3 bottom-0.5 h-[1.5px] rounded-full bg-white/45 ${
                          isActive ? 'opacity-0' : 'opacity-100'
                        }`}
                      />
                    )}

                    {/* Active Luminous Violet Underline + Centered Precision Dot */}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-line"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : {
                                type: 'spring',
                                stiffness: 360,
                                damping: 28,
                                mass: 0.78,
                              }
                        }
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 bottom-0.5 flex items-center justify-center"
                      >
                        <span className="h-[2px] w-full rounded-full bg-gradient-to-r from-[#9186CE]/20 via-[#C8C1F0] to-[#9186CE]/20 shadow-[0_0_12px_rgba(145,134,206,0.85)]" />
                        <span className="absolute -bottom-[1.5px] h-[5px] w-[5px] rounded-full bg-[#C8C1F0] shadow-[0_0_10px_rgba(145,134,206,1)]" />
                      </motion.span>
                    )}

                    {/* Soft Boxless Click Light Bloom */}
                    <AnimatePresence>
                      {isPulsing && !prefersReducedMotion && (
                        <motion.span
                          key={clickPulse.key}
                          initial={{ opacity: 0.8, scale: 0.6 }}
                          animate={{ opacity: 0, scale: 1.45 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,rgba(145,134,206,0.45)_0%,rgba(145,134,206,0)_70%)]"
                        />
                      )}
                    </AnimatePresence>

                    <motion.span
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { y: isHovered && !isActive && isDesktopInteractive ? -1.5 : 0 }
                      }
                      transition={{ duration: 0.18, ease: MOTION_EASE }}
                      className="relative z-10 inline-block"
                    >
                      {link.label}
                    </motion.span>
                  </motion.a>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* Right Utility Icons: LinkedIn, Search, Menu */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <motion.a
              href={portfolioData.hero.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#A6A2B5] hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <Linkedin className="h-4 w-4" strokeWidth={1.75} />
            </motion.a>

            <motion.button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search portfolio"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#A6A2B5] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" strokeWidth={1.75} />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#A6A2B5] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Full-Screen Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen navigation menu"
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0B0A10]/98 backdrop-blur-xl px-6 py-6 sm:px-10 md:px-16 md:py-10"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                {portfolioData.brand.logo}
              </span>
              <motion.button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                whileHover={prefersReducedMotion ? undefined : { rotate: 90, scale: 1.06 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <LayoutGroup id="fullscreen-overlay-nav">
              <nav
                aria-label="Full-screen menu"
                onPointerMove={handleMenuPointerTrack}
                onPointerLeave={() => setMenuHoveredId(null)}
                className="my-auto flex flex-col gap-3 sm:gap-4"
              >
                {portfolioData.navLinks.map((link, index) => {
                  const isActive = displayedActiveId === link.id;
                  const isHighlighted = menuHoveredId ? menuHoveredId === link.id : isActive;

                  return (
                    <motion.a
                      key={link.id}
                      data-menu-nav-id={link.id}
                      href={link.href}
                      draggable={false}
                      onMouseEnter={() => setMenuHoveredId(link.id)}
                      onClick={(e) => handleLinkClick(e, link.href, link.id)}
                      initial={prefersReducedMotion ? false : { opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: -12 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98, x: 8 }}
                      transition={{
                        delay: 0.04 + index * 0.045,
                        duration: MOTION_DURATION.fast,
                        ease: MOTION_EASE,
                      }}
                      className={`group relative flex items-baseline gap-5 py-1.5 pl-4 transition-colors ${
                        isActive || isHighlighted
                          ? 'text-white'
                          : 'text-[#A6A2B5] hover:text-white'
                      }`}
                    >
                      {isHighlighted && (
                        <motion.span
                          layoutId="fullscreen-nav-indicator"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : {
                                  type: 'spring',
                                  stiffness: 380,
                                  damping: 32,
                                }
                          }
                          aria-hidden="true"
                          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b from-[#C8C1F0] to-[#9186CE] shadow-[0_0_14px_rgba(145,134,206,0.9)]"
                        />
                      )}
                      <span
                        className={`text-xs font-medium tracking-[0.2em] tabular-nums transition-colors ${
                          isHighlighted ? 'text-[#C8C1F0]' : 'text-[#9186CE]'
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <span className="font-display text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight group-hover:translate-x-2.5 transition-transform duration-200">
                        {link.label}
                      </span>
                    </motion.a>
                  );
                })}
              </nav>
            </LayoutGroup>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6 text-xs uppercase tracking-[0.2em] text-[#A6A2B5]">
              <span>{portfolioData.brand.name}</span>
              <div className="flex items-center gap-6">
                <a
                  href={portfolioData.hero.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub
                </a>
                <a
                  href={portfolioData.hero.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
                <a
                  href={`mailto:${portfolioData.contact.emailAddress}`}
                  className="hover:text-white transition-colors"
                >
                  Email
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
