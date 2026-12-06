import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ExternalLink, FileText, Image as ImageIcon, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { CredentialItem } from '@/data/portfolio';

interface CertificateLightboxProps {
  credential: CredentialItem;
  onClose: () => void;
}

export default function CertificateLightbox({ credential, onClose }: CertificateLightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [viewMode, setViewMode] = useState<'pdf' | 'image'>(
    credential.imageSrc ? 'image' : 'pdf'
  );
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setViewMode(credential.imageSrc ? 'image' : 'pdf');
    setZoom(1);
    const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (viewMode === 'image') {
        if (e.key === '+' || e.key === '=') {
          setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
        } else if (e.key === '-') {
          setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
        } else if (e.key === '0') {
          setZoom(1);
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [credential, onClose, viewMode]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="credential-lightbox-title"
      className="fixed inset-0 z-[60] flex flex-col bg-black/88 backdrop-blur-md p-4 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#14121C]/95 px-4 sm:px-6 py-3.5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9186CE]">
            <span>{credential.typeLabel}</span>
            {credential.date && (
              <>
                <span aria-hidden="true" className="text-[#6E6A7D]">
                  ·
                </span>
                <span className="text-[#A6A2B5]">{credential.date}</span>
              </>
            )}
          </div>
          <h3
            id="credential-lightbox-title"
            className="mt-0.5 truncate font-display text-sm sm:text-base font-bold text-white"
          >
            {credential.title}
          </h3>
          {credential.issuer && (
            <p className="truncate text-xs text-[#A6A2B5]">{credential.issuer}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Toggle PDF / Image Preview if both exist */}
          {credential.pdfUrl && credential.imageSrc && (
            <div className="inline-flex rounded-lg border border-white/12 bg-[#0B0A10] p-0.5">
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
          )}

          {/* Zoom Controls (when in Image Preview mode) */}
          {viewMode === 'image' && credential.imageSrc && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#A6A2B5] hover:border-[#9186CE] hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                disabled={zoom >= 2.5}
                aria-label="Zoom in"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#A6A2B5] hover:border-[#9186CE] hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                disabled={zoom === 1}
                aria-label="Reset zoom"
                className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#A6A2B5] hover:border-[#9186CE] hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </>
          )}

          {/* Open in New Tab Fallback */}
          {credential.pdfUrl && (
            <a
              href={credential.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0A10] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors whitespace-nowrap"
            >
              Open in new tab
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          {/* Verify Link (when filled) */}
          {credential.credentialUrl && (
            <a
              href={credential.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors whitespace-nowrap"
            >
              Verify
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close certificate lightbox"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Viewer Stage */}
      <div
        className="mx-auto mt-4 flex w-full max-w-6xl flex-1 items-center justify-center overflow-auto"
        onClick={onClose}
      >
        {viewMode === 'pdf' && credential.pdfUrl ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/15 bg-[#14121C] shadow-2xl"
          >
            <iframe
              src={`${credential.pdfUrl}#view=FitH`}
              title={`${credential.title} certificate PDF`}
              className="h-[75vh] w-full flex-1 bg-[#0B0A10]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/12 bg-[#14121C] px-4 py-2.5 text-xs text-[#A6A2B5]">
              <span>
                Having trouble viewing the embedded PDF on this device?
              </span>
              <div className="flex items-center gap-4">
                {credential.imageSrc && (
                  <button
                    type="button"
                    onClick={() => setViewMode('image')}
                    className="font-semibold text-[#9186CE] hover:text-white transition-colors cursor-pointer"
                  >
                    Switch to Image Preview
                  </button>
                )}
                <a
                  href={credential.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white hover:text-[#9186CE] transition-colors"
                >
                  Open PDF in new tab
                </a>
              </div>
            </div>
          </motion.div>
        ) : (
          credential.imageSrc && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => (z > 1 ? 1 : 1.75));
              }}
              className="relative flex items-center justify-center p-2"
              title={zoom > 1 ? 'Click to reset zoom' : 'Click to zoom in'}
            >
              <img
                src={credential.imageSrc}
                alt={
                  credential.imageAlt ||
                  `${credential.title} certificate${credential.issuer ? ` issued by ${credential.issuer}` : ''}`
                }
                width={credential.imageWidth || 1754}
                height={credential.imageHeight || 1240}
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className={`max-h-[78vh] w-auto max-w-full rounded-lg border border-white/15 shadow-2xl transition-transform duration-200 ${
                  zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />
            </motion.div>
          )
        )}
      </div>
    </motion.div>
  );
}
