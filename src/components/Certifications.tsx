import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Award, ChevronDown, ChevronUp, ExternalLink, Eye } from 'lucide-react';
import { CredentialItem, portfolioData } from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  useFailSafeInView,
  useIsDesktopInteractive,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import { SectionHeading } from './SectionHeading';

type CredentialFilter = (typeof portfolioData.credentials.filters)[number];

interface CertificationsProps {
  onOpenCertificate: (credential: CredentialItem) => void;
}

function CredentialCard({
  item,
  idx,
  forceReveal,
  onOpenCertificate,
}: {
  item: CredentialItem;
  idx: number;
  forceReveal: boolean;
  onOpenCertificate: (credential: CredentialItem) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktopInteractive = useIsDesktopInteractive();
  const cardRef = useRef<HTMLElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(cardRef);

  const shouldShow = Boolean(prefersReducedMotion) || forceReveal || isVisible;
  const hasFile = Boolean(item.pdfUrl || item.imageSrc);

  return (
    <motion.article
      ref={cardRef}
      layout={!prefersReducedMotion}
      initial={
        prefersReducedMotion
          ? false
          : isDesktopInteractive
          ? { opacity: 0, rotateX: -10, y: 16 }
          : { opacity: 0, y: 16 }
      }
      animate={shouldShow ? { opacity: 1, rotateX: 0, y: 0 } : undefined}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
      viewport={VIEWPORT_ONCE}
      onViewportEnter={markVisible}
      transition={{
        duration: MOTION_DURATION.fast,
        delay: Math.min((idx % 6) * 0.04, 0.24),
        ease: MOTION_EASE,
      }}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/12 bg-[#14121C] transition-all duration-200 hover:-translate-y-1 hover:border-[#9186CE]/65 hover:shadow-[0_12px_36px_-12px_rgba(145,134,206,0.28)]"
    >
      <div>
        {item.imageSrc && (
          <button
            type="button"
            onClick={() => onOpenCertificate(item)}
            aria-label={`View ${item.title} certificate`}
            className="relative block w-full overflow-hidden border-b border-white/10 bg-[#0B0A10] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#9186CE]"
          >
            <img
              src={item.imageSrc}
              alt={
                item.imageAlt ||
                `${item.title} certificate${item.issuer ? ` issued by ${item.issuer}` : ''}`
              }
              width={item.imageWidth || 1286}
              height={item.imageHeight || 909}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="aspect-[1754/1240] w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A10]/65 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            />
          </button>
        )}

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]">
              <span className="text-[#9186CE]">{item.typeLabel}</span>
              {item.date && (
                <>
                  <span aria-hidden="true" className="text-[#6E6A7D]">
                    ·
                  </span>
                  <span className="text-[#A6A2B5] tabular-nums">{item.date}</span>
                </>
              )}
            </div>

            {item.category === 'Internships' && item.isCurrent ? (
              <span className="rounded-sm border border-[#9186CE]/45 bg-[#9186CE]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D8D3F5]">
                CURRENT
              </span>
            ) : (
              <Award className="h-4 w-4 shrink-0 text-[#9186CE]/80" aria-hidden="true" />
            )}
          </div>

          <h3 className="mt-4 font-display text-base font-bold leading-snug tracking-tight text-white">
            {item.title}
          </h3>

          {item.issuer && (
            <p className="mt-2 text-xs font-medium text-[#A6A2B5]">{item.issuer}</p>
          )}
        </div>
      </div>

      <div className="px-6 pb-6 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        {hasFile ? (
          <button
            type="button"
            onClick={() => onOpenCertificate(item)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-[#0B0A10]/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#9186CE] hover:text-[#9186CE] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </button>
        ) : item.comingSoon ? (
          <span className="text-[11px] font-medium italic text-[#A6A2B5]">
            Certificate coming soon
          </span>
        ) : (
          <span className="text-[11px] font-medium text-[#6E6A7D]">
            {item.date || 'Completed'}
          </span>
        )}

        {item.credentialUrl && (
          <a
            href={item.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6A2B5] hover:text-[#9186CE] transition-colors shrink-0"
          >
            Verify
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </motion.article>
  );
}

export default function Certifications({ onOpenCertificate }: CertificationsProps) {
  const [activeFilter, setActiveFilter] = useState<CredentialFilter>('All');
  const [showAll, setShowAll] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const allItems = portfolioData.credentials.items;
  const totalCount = allItems.length;

  const filteredItems =
    activeFilter === 'All'
      ? showAll
        ? allItems
        : allItems.filter((item) => item.featuredRelevant).slice(0, 6)
      : allItems.filter((item) => item.category === activeFilter);

  const hasMoreToExpand = activeFilter === 'All' && totalCount > 6;

  return (
    <section id="certifications" className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-6">
          <SectionHeading
            outlined={portfolioData.credentials.headingOutlined}
            solid={portfolioData.credentials.headingSolid}
          />

          {/* Filter Tabs with Sliding Active Pill */}
          <div
            role="tablist"
            aria-label="Filter credentials by category"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-white/12 bg-[#14121C] p-1.5 self-start"
          >
            {portfolioData.credentials.filters.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveFilter(filter);
                    setHasInteracted(true);
                  }}
                  className={`relative rounded-md px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'text-[#0B0A10]' : 'text-[#A6A2B5] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="credentials-filter-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md bg-[#9186CE]"
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Credentials Grid (never starts at opacity 0) */}
        <div
          style={{ perspective: 1000 }}
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <CredentialCard
                key={item.id}
                item={item}
                idx={idx}
                forceReveal={hasInteracted}
                onOpenCertificate={onOpenCertificate}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Show All (N) / Show Less Button on All Tab */}
        {hasMoreToExpand && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setShowAll((prev) => !prev);
                setHasInteracted(true);
              }}
              className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-[#14121C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors duration-200 hover:border-[#9186CE] hover:text-[#9186CE] cursor-pointer"
            >
              {showAll ? (
                <>
                  Show fewer
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Show all ({totalCount})
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
