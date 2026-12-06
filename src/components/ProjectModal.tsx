import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Gamepad2,
  Github,
  Image as ImageIcon,
  Maximize2,
  Play,
  Presentation,
  Terminal,
  X,
} from 'lucide-react';
import {
  CredentialItem,
  portfolioData,
  ProjectItem,
  ProjectScreenshot,
} from '@/data/portfolio';
import { MemoryMiniDemo } from './MemoryMiniDemo';

type FeaturedModalTab = 'case-study' | 'try-it' | 'certificate' | 'presentation';

interface ProjectModalProps {
  project: ProjectItem;
  onClose: () => void;
  onOpenCertificate?: (credential: CredentialItem) => void;
  onOpenDemoVideo?: (url: string, title: string) => void;
  onOpenScreenshotLightbox?: (screenshots: ProjectScreenshot[], index: number) => void;
}

function useFocusTrapAndScrollLock(
  containerRef: React.RefObject<HTMLDivElement | null>,
  onClose: () => void
) {
  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;
      const closeBtn = container.querySelector<HTMLElement>('[data-modal-close]');
      if (closeBtn) {
        closeBtn.focus();
        return;
      }
      const focusable = container.querySelector<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      focusable?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      const openDialogs = document.querySelectorAll('[role="dialog"]');
      const myDialog = containerRef.current?.closest('[role="dialog"]') ?? containerRef.current;
      if (openDialogs.length > 0 && openDialogs[openDialogs.length - 1] !== myDialog) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== 'Tab' || !containerRef.current) return;
      const focusables = Array.from(
        containerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !containerRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (
        document.activeElement === last ||
        !containerRef.current.contains(document.activeElement)
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousActive?.focus?.();
    };
  }, [containerRef, onClose]);
}

interface PreviewSlide {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

function PdfPreviewBlock({
  pdfUrl,
  title,
  fallbackImageSrc,
  fallbackImageAlt,
  fallbackWidth,
  fallbackHeight,
  fallbackImages,
  onOpenFullSize,
}: {
  pdfUrl: string;
  title: string;
  fallbackImageSrc?: string;
  fallbackImageAlt?: string;
  fallbackWidth?: number;
  fallbackHeight?: number;
  fallbackImages?: PreviewSlide[];
  onOpenFullSize?: () => void;
}) {
  const slides: PreviewSlide[] =
    fallbackImages && fallbackImages.length > 0
      ? fallbackImages
      : fallbackImageSrc
        ? [
            {
              src: fallbackImageSrc,
              alt: fallbackImageAlt || title,
              width: fallbackWidth,
              height: fallbackHeight,
            },
          ]
        : [];

  const hasPreview = slides.length > 0;
  const [previewMode, setPreviewMode] = useState<'pdf' | 'image'>(
    hasPreview ? 'image' : 'pdf'
  );
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    setPreviewMode(hasPreview ? 'image' : 'pdf');
    setSlideIndex(0);
  }, [pdfUrl, hasPreview]);

  const activeSlide = slides[slideIndex] || slides[0];

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-white/12 bg-[#0B0A10]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
        {hasPreview ? (
          <div className="inline-flex rounded-md border border-white/12 bg-[#14121C] p-0.5">
            <button
              type="button"
              onClick={() => setPreviewMode('image')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                previewMode === 'image'
                  ? 'bg-[#9186CE] text-[#0B0A10]'
                  : 'text-[#A6A2B5] hover:text-white'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('pdf')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                previewMode === 'pdf'
                  ? 'bg-[#9186CE] text-[#0B0A10]'
                  : 'text-[#A6A2B5] hover:text-white'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              PDF
            </button>
          </div>
        ) : (
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6A2B5]">
            Embedded PDF
          </span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {onOpenFullSize && (
            <button
              type="button"
              onClick={onOpenFullSize}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#14121C] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Open full size
            </button>
          )}
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors"
          >
            Open in new tab
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {previewMode === 'pdf' ? (
        <div>
          <iframe
            src={`${pdfUrl}#view=FitH`}
            title={title}
            className="hidden sm:block h-[420px] w-full bg-[#0B0A10]"
          />
          {activeSlide ? (
            <div className="sm:hidden p-3 flex flex-col items-center gap-3">
              <img
                src={activeSlide.src}
                alt={activeSlide.alt}
                width={activeSlide.width || 1286}
                height={activeSlide.height || 909}
                loading="lazy"
                className="max-h-[300px] w-auto max-w-full rounded-md border border-white/10"
              />
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9186CE] hover:text-white transition-colors"
              >
                Tap to open full PDF in new tab
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <iframe
              src={`${pdfUrl}#view=FitH`}
              title={title}
              className="sm:hidden h-[340px] w-full bg-[#0B0A10]"
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#14121C] px-4 py-2.5 text-xs text-[#A6A2B5]">
            <span>
              If the embedded PDF appears blank in Safari or an iframe preview, switch to Preview or Open in new tab.
            </span>
            <div className="flex items-center gap-3">
              {hasPreview && (
                <button
                  type="button"
                  onClick={() => setPreviewMode('image')}
                  className="font-semibold text-[#9186CE] hover:text-white transition-colors cursor-pointer"
                >
                  Switch to Preview
                </button>
              )}
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white hover:text-[#9186CE] transition-colors"
              >
                Open in new tab
              </a>
            </div>
          </div>
        </div>
      ) : (
        activeSlide && (
          <div className="flex flex-col items-center gap-3 p-4">
            <img
              src={activeSlide.src}
              alt={activeSlide.alt}
              width={activeSlide.width || 1286}
              height={activeSlide.height || 909}
              loading="lazy"
              className="max-h-[420px] w-auto max-w-full rounded-md border border-white/10"
            />
            {slides.length > 1 && (
              <div className="flex w-full flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#14121C] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <span className="text-xs font-medium text-[#A6A2B5]">
                  Slide {slideIndex + 1} of {slides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#14121C] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}

export function ProjectModal({
  project,
  onClose,
  onOpenCertificate,
  onOpenDemoVideo,
  onOpenScreenshotLightbox,
}: ProjectModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<FeaturedModalTab>('case-study');
  const [copiedCode, setCopiedCode] = useState(false);

  useFocusTrapAndScrollLock(dialogRef, onClose);

  useEffect(() => {
    setActiveTab('case-study');
    setCopiedCode(false);
  }, [project.id]);

  const matchedCert = useMemo(
    () =>
      project.certificateId
        ? portfolioData.credentials.items.find((c) => c.id === project.certificateId)
        : undefined,
    [project.certificateId]
  );

  const handleCopyCommand = async () => {
    if (!project.howToRun) return;
    try {
      await navigator.clipboard.writeText(project.howToRun);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  const isFeaturedModal = Boolean(project.featured);
  const tags = project.tags && project.tags.length > 0 ? project.tags : project.techStack;
  const screenshots = project.screenshots || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-md p-0 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.95 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-full w-full flex-col overflow-hidden border-0 sm:border sm:border-white/15 bg-[#14121C] sm:h-auto sm:max-h-[90vh] sm:max-w-3xl sm:rounded-2xl shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/12 px-5 py-5 sm:px-8 sm:py-6">
          <div className="min-w-0">
            {project.badge && (
              <span className="inline-block rounded border border-[#9186CE]/35 bg-[#9186CE]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C8C1F0]">
                {project.badge}
              </span>
            )}
            <h3
              id="project-modal-title"
              className="mt-2.5 font-display text-xl sm:text-3xl font-extrabold tracking-tight text-white"
            >
              {project.title}
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-white/12 bg-[#0B0A10] px-2.5 py-1 text-[11px] font-medium text-[#E4E2EE]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            data-modal-close
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#A6A2B5] hover:border-[#9186CE] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Featured Modal Tabs */}
        {isFeaturedModal && (
          <div
            role="tablist"
            aria-label="Memory Puzzle Game sections"
            className="flex items-center gap-1 overflow-x-auto border-b border-white/12 bg-[#0B0A10]/60 px-5 sm:px-8 py-2.5"
          >
            {(
              [
                { id: 'case-study', label: 'Case Study', icon: Terminal },
                { id: 'try-it', label: 'Try it', icon: Gamepad2 },
                { id: 'certificate', label: 'Certificate', icon: Award },
                { id: 'presentation', label: 'Presentation', icon: Presentation },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#9186CE] text-[#0B0A10]'
                      : 'text-[#A6A2B5] hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
          {!isFeaturedModal ? (
            /* Course Project Modal */
            <div className="space-y-7">
              <div>
                <p className="text-sm sm:text-base leading-relaxed text-[#A6A2B5]">
                  {project.fullDescription || project.shortDescription}
                </p>
              </div>

              <div className="border-t border-white/12 pt-6">
                <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                  Key Features
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-[#E4E2EE]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9186CE]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Certificate of Completion Block */}
              <div className="border-t border-white/12 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                    {project.certificateLabel || 'Certificate of Completion'}
                  </h4>
                  {matchedCert?.credentialUrl && (
                    <a
                      href={matchedCert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9186CE] hover:text-white transition-colors"
                    >
                      Verify credential
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {matchedCert && matchedCert.pdfUrl ? (
                  <>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#E4E2EE]">
                      <span className="font-medium text-white">{matchedCert.issuer}</span>
                      {matchedCert.date && (
                        <>
                          <span aria-hidden="true" className="text-[#6E6A7D]">
                            ·
                          </span>
                          <span className="text-[#A6A2B5]">{matchedCert.date}</span>
                        </>
                      )}
                    </div>
                    <PdfPreviewBlock
                      key={`${project.id}-course-cert`}
                      pdfUrl={matchedCert.pdfUrl}
                      title={`${project.title} Certificate of Completion`}
                      fallbackImageSrc={matchedCert.imageSrc}
                      fallbackImageAlt={matchedCert.imageAlt}
                      fallbackWidth={matchedCert.imageWidth}
                      fallbackHeight={matchedCert.imageHeight}
                      onOpenFullSize={
                        onOpenCertificate ? () => onOpenCertificate(matchedCert) : undefined
                      }
                    />
                  </>
                ) : (
                  <p className="mt-3 rounded-lg border border-white/10 bg-[#0B0A10]/60 px-4 py-3 text-sm text-[#6E6A7D]">
                    Certificate not added yet
                  </p>
                )}
              </div>

              {project.githubUrl && (
                <div className="border-t border-white/12 pt-6">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors"
                  >
                    <Github className="h-4 w-4" />
                    View Code
                  </a>
                </div>
              )}
            </div>
          ) : (
            /* Featured Project Modal Tabs */
            <>
              {activeTab === 'case-study' && (
                <div className="space-y-7">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                      Overview
                    </h4>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A6A2B5]">
                      {project.fullDescription}
                    </p>
                  </div>

                  <div className="border-t border-white/12 pt-6">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                      Key Features
                    </h4>
                    <ul className="mt-3 space-y-2.5">
                      {project.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-3 text-sm text-[#E4E2EE]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9186CE]"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {project.howToRun && (
                    <div className="border-t border-white/12 pt-6">
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                          How to Run
                        </h4>
                        <button
                          type="button"
                          onClick={handleCopyCommand}
                          className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-[#0B0A10] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6A2B5] hover:border-[#9186CE] hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedCode ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#9186CE]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="mt-3 overflow-x-auto rounded-lg border border-white/12 bg-[#0B0A10] p-4 font-mono text-xs leading-relaxed text-[#E4E2EE]">
                        <code>{project.howToRun}</code>
                      </pre>
                    </div>
                  )}

                  <div className="border-t border-white/12 pt-6">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                      Tech Stack
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tags.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/12 bg-[#0B0A10] px-3 py-1.5 text-xs font-medium text-white"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/12 pt-6">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                      Screenshots Gallery
                    </h4>
                    {screenshots.length > 0 ? (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {screenshots.map((shot, idx) => (
                          <button
                            key={shot.id}
                            type="button"
                            onClick={() => onOpenScreenshotLightbox?.(screenshots, idx)}
                            className="group overflow-hidden rounded-xl border border-white/12 bg-[#0B0A10] text-left transition-colors hover:border-[#9186CE] cursor-pointer"
                          >
                            <div className="aspect-[16/10] w-full overflow-hidden bg-[#0B0A10]">
                              <img
                                src={shot.src}
                                alt={shot.alt}
                                width={shot.width}
                                height={shot.height}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </div>
                            <p className="px-3.5 py-2.5 text-xs text-[#A6A2B5] group-hover:text-white transition-colors">
                              {shot.caption}
                            </p>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 rounded-lg border border-white/10 bg-[#0B0A10]/60 px-4 py-3 text-sm text-[#6E6A7D]">
                        Screenshots not uploaded yet.
                      </p>
                    )}
                  </div>

                  {project.whatILearned && (
                    <div className="border-t border-white/12 pt-6">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                        What I Learned
                      </h4>
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#E4E2EE]">
                        {project.whatILearned}
                      </p>
                    </div>
                  )}

                  {(project.githubUrl || project.demoVideoUrl) && (
                    <div className="flex flex-wrap items-center gap-3 border-t border-white/12 pt-6">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors"
                        >
                          <Github className="h-4 w-4" />
                          View Code
                        </a>
                      )}
                      {project.demoVideoUrl && onOpenDemoVideo && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenDemoVideo(project.demoVideoUrl!, project.title)
                          }
                          className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
                        >
                          <Play className="h-4 w-4" />
                          Watch Demo
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'try-it' && <MemoryMiniDemo />}

              {activeTab === 'certificate' && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                    {project.certificateLabel || 'Internship Certificate - LiveTech India'}
                  </h4>
                  {matchedCert && matchedCert.pdfUrl ? (
                    <>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#E4E2EE]">
                        <span className="font-medium text-white">{matchedCert.issuer}</span>
                        {matchedCert.date && (
                          <>
                            <span aria-hidden="true" className="text-[#6E6A7D]">
                              ·
                            </span>
                            <span className="text-[#A6A2B5]">{matchedCert.date}</span>
                          </>
                        )}
                      </div>
                      <PdfPreviewBlock
                        key={`${project.id}-featured-cert`}
                        pdfUrl={matchedCert.pdfUrl}
                        title={
                          project.certificateLabel || 'Internship Certificate - LiveTech India'
                        }
                        fallbackImageSrc={matchedCert.imageSrc}
                        fallbackImageAlt={matchedCert.imageAlt}
                        fallbackWidth={matchedCert.imageWidth}
                        fallbackHeight={matchedCert.imageHeight}
                        onOpenFullSize={
                          onOpenCertificate ? () => onOpenCertificate(matchedCert) : undefined
                        }
                      />
                    </>
                  ) : (
                    <p className="mt-3 rounded-lg border border-white/10 bg-[#0B0A10]/60 px-4 py-3 text-sm text-[#6E6A7D]">
                      Certificate not added yet
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'presentation' && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                    {project.presentationLabel || 'Project Presentation'}
                  </h4>
                  {project.presentationUrl ? (
                    <PdfPreviewBlock
                      key={`${project.id}-presentation`}
                      pdfUrl={project.presentationUrl}
                      title={`${project.title} Presentation`}
                      fallbackImages={project.presentationSlides}
                    />
                  ) : (
                    <p className="mt-3 rounded-lg border border-white/10 bg-[#0B0A10]/60 px-4 py-3 text-sm text-[#6E6A7D]">
                      Presentation PDF not added yet
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

interface ScreenshotLightboxProps {
  screenshots: ProjectScreenshot[];
  initialIndex: number;
  projectTitle: string;
  onClose: () => void;
}

export function ScreenshotLightbox({
  screenshots,
  initialIndex,
  projectTitle,
  onClose,
}: ScreenshotLightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initialIndex);

  useFocusTrapAndScrollLock(containerRef, onClose);

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIndex((prev) => (prev + 1) % screenshots.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screenshots.length]);

  const current = screenshots[index];
  if (!current) return null;

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${projectTitle} screenshot viewer`}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex flex-col justify-between bg-black/92 backdrop-blur-md p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-xl border border-white/12 bg-[#14121C]/95 px-4 py-3"
      >
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9186CE]">
            {projectTitle} · {index + 1} / {screenshots.length}
          </p>
          <p className="mt-0.5 truncate text-xs sm:text-sm text-white">{current.caption}</p>
        </div>

        <button
          type="button"
          data-modal-close
          onClick={onClose}
          aria-label="Close screenshot lightbox"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className="relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center py-4"
        onClick={onClose}
      >
        {screenshots.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
            }}
            aria-label="Previous screenshot"
            className="absolute left-2 sm:left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#14121C]/90 text-white hover:border-[#9186CE] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <motion.div
          key={current.id}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[75vh] max-w-full flex-col items-center"
        >
          <img
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            className="max-h-[72vh] w-auto max-w-full rounded-xl border border-white/15 object-contain shadow-2xl"
          />
        </motion.div>

        {screenshots.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((prev) => (prev + 1) % screenshots.length);
            }}
            aria-label="Next screenshot"
            className="absolute right-2 sm:right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#14121C]/90 text-white hover:border-[#9186CE] transition-colors cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

function getEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      if (id) return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
    return null;
  } catch {
    return null;
  }
}

export function DemoVideoModal({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  useFocusTrapAndScrollLock(containerRef, onClose);
  const embedUrl = getEmbedUrl(url);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} demo video`}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/88 backdrop-blur-md p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#14121C] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-4">
          <h3 className="font-display text-base sm:text-lg font-bold text-white">
            {title} — Demo
          </h3>
          <button
            type="button"
            data-modal-close
            onClick={onClose}
            aria-label="Close demo video"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={`${title} video demo`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          ) : (
            <video src={url} controls className="h-full w-full" />
          )}
        </div>
      </div>
    </motion.div>
  );
}
