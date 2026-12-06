import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';

interface ResumeModalProps {
  onClose: () => void;
}

export default function ResumeModal({ onClose }: ResumeModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const resumeUrl = portfolioData.hero.resumeUrl;
  const viewerPdfUrl = `${resumeUrl}?v=2`;
  const [viewMode, setViewMode] = useState<'image' | 'pdf'>('image');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (viewMode === 'image') {
        if (e.key === '+' || e.key === '=') {
          setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))));
        } else if (e.key === '-') {
          setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
        } else if (e.key === '0') {
          setZoom(1);
        }
      }

      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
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
  }, [onClose, viewMode]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[65] flex flex-col bg-black/90 backdrop-blur-md p-3 sm:p-6"
    >
      <motion.div
        ref={dialogRef}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#14121C] shadow-2xl"
      >
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 px-4 sm:px-6 py-3.5">
          <div className="min-w-0 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#0B0A10] text-[#9186CE]">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9186CE]">
                Resume PDF
              </p>
              <h2
                id="resume-modal-title"
                className="truncate font-display text-sm sm:text-base font-bold text-white"
              >
                {portfolioData.brand.name} — {portfolioData.brand.roleTitle}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Preview / Embedded PDF Toggle */}
            <div className="hidden sm:inline-flex rounded-lg border border-white/12 bg-[#0B0A10] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('image')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  viewMode === 'image'
                    ? 'bg-[#9186CE] text-[#0B0A10]'
                    : 'text-[#A6A2B5] hover:text-white'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-[#9186CE] text-[#0B0A10]'
                    : 'text-[#A6A2B5] hover:text-white'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                PDF
              </button>
            </div>

            {viewMode === 'image' && (
              <>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  disabled={zoom <= 1}
                  aria-label="Zoom out resume"
                  className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#A6A2B5] hover:border-[#9186CE] hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                  disabled={zoom >= 2.25}
                  aria-label="Zoom in resume"
                  className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#A6A2B5] hover:border-[#9186CE] hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    aria-label="Reset zoom"
                    className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#A6A2B5] hover:border-[#9186CE] hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </>
            )}

            <a
              href={resumeUrl}
              download="Bhavesh_Jaware_Resume.pdf"
              className="inline-flex items-center gap-1.5 rounded-sm bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </a>

            <a
              href={viewerPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-[#0B0A10] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors whitespace-nowrap"
            >
              Open in new tab
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body: Renders crisp PNG preview by default so Safari / iframe embeds never show a blank white box */}
        <div className="flex flex-1 flex-col overflow-auto bg-[#0B0A10]">
          {viewMode === 'image' ? (
            <div className="flex flex-1 flex-col items-center justify-start p-4 sm:p-8 overflow-auto">
              <img
                src="/resume-page-1.png?v=2"
                alt="Bhavesh Deepak Jaware Resume — Education, Technical Skills, Internship Experience, Projects, and Certifications"
                width={1654}
                height={2339}
                referrerPolicy="no-referrer"
                onClick={() => setZoom((z) => (z > 1 ? 1 : 1.5))}
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top center',
                }}
                className={`w-full max-w-[820px] h-auto rounded-lg border border-white/15 bg-white shadow-2xl transition-transform duration-200 ${
                  zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col">
              <iframe
                src={`${viewerPdfUrl}#view=FitH`}
                title="Bhavesh Jaware Resume PDF"
                className="h-full w-full flex-1 bg-[#0B0A10]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/12 bg-[#14121C] px-4 py-2.5 text-xs text-[#A6A2B5]">
                <span>
                  Browser blocking inline PDF inside an iframe? Switch to Preview or open in a new tab.
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setViewMode('image')}
                    className="font-semibold text-[#9186CE] hover:text-white transition-colors cursor-pointer"
                  >
                    Switch to Preview
                  </button>
                  <a
                    href={viewerPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-white hover:text-[#9186CE] transition-colors"
                  >
                    Open PDF in new tab
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
