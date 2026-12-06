import { ArrowLeft } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';

interface NotFoundProps {
  onGoHome: () => void;
}

export function NotFound({ onGoHome }: NotFoundProps) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0B0A10] px-5 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(145, 134, 206, 0.16) 0%, transparent 55%)',
        }}
      />

      <div className="relative z-10 max-w-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9186CE]">
          {portfolioData.brand.logo} — Page Not Found
        </p>

        <h1 className="mt-4 flex items-baseline justify-center gap-4 text-[clamp(3.25rem,10vw,6.5rem)] leading-none">
          <span className="font-outline">404</span>
          <span className="font-display font-extrabold text-white">ERROR</span>
        </h1>

        <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#A6A2B5]">
          The page you requested does not exist or has been moved.
        </p>

        <button
          type="button"
          onClick={onGoHome}
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors duration-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </button>
      </div>
    </main>
  );
}
