import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { CredentialItem, portfolioData, ProjectItem } from '@/data/portfolio';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { RecruiterStrip } from './components/RecruiterStrip';
import About from './components/About';
import MarqueeStrip from './components/MarqueeStrip';
import Journey from './components/Journey';
import Projects from './components/Projects';
import GitHubSection from './components/GitHubSection';
import Skills from './components/Skills';
import Certifications from './components/Certifications';
import ContactFooter from './components/ContactFooter';
import { SearchModal } from './components/SearchModal';
import { NotFound } from './components/NotFound';
import {
  BackgroundLayer,
  CustomCursor,
  Preloader,
  ScrollProgressBar,
} from './components/MotionPrimitives';

const CertificateLightbox = lazy(() => import('./components/CertificateLightbox'));
const ResumeModal = lazy(() => import('./components/ResumeModal'));

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [searchOpen, setSearchOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<CredentialItem | null>(null);
  const [copiedToast, setCopiedToast] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const [heroReady, setHeroReady] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const seen = Boolean(window.sessionStorage.getItem('bj_preloader_seen_v1'));
      return reduced || seen;
    } catch {
      return true;
    }
  });

  const [isNotFound, setIsNotFound] = useState<boolean>(() => {
    const path = window.location.pathname;
    return path !== '/' && path !== '/index.html';
  });

  const handlePreloaderFinished = useCallback(() => {
    setHeroReady(true);
  }, []);

  // Fail-safe guarantee so Hero never remains hidden even if preloader callback stalls
  useEffect(() => {
    if (heroReady) return;
    const timer = window.setTimeout(() => setHeroReady(true), 1200);
    return () => window.clearTimeout(timer);
  }, [heroReady]);

  // Global Cmd/Ctrl + K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      setIsNotFound(path !== '/' && path !== '/index.html');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isNotFound) return;

    const sectionIds = ['hero', ...portfolioData.navLinks.map((link) => link.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: 0.05,
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isNotFound]);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const cleanId = sectionId.replace('#', '');
      if (isNotFound) {
        window.history.pushState({}, '', '/');
        setIsNotFound(false);
        window.setTimeout(() => {
          const target = document.getElementById(cleanId);
          target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
        return;
      }
      if (cleanId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(cleanId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [isNotFound]
  );

  const handleSelectProjectFromSearch = useCallback(
    (project: ProjectItem) => {
      navigateToSection('projects');
      window.setTimeout(() => {
        setSelectedProject(project);
      }, 220);
    },
    [navigateToSection]
  );

  const handleCopyEmail = useCallback(() => {
    const email = portfolioData.contact.emailAddress;
    const triggerToast = () => {
      setCopiedToast(true);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => setCopiedToast(false), 2400);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(triggerToast).catch(triggerToast);
    } else {
      try {
        const area = document.createElement('textarea');
        area.value = email;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      } catch {
        // ignore clipboard fallback failures
      }
      triggerToast();
    }
  }, []);

  const handleGoHome = () => {
    window.history.pushState({}, '', '/');
    setIsNotFound(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#0B0A10] text-white font-body">
        <BackgroundLayer />
        <ScrollProgressBar />
        <CustomCursor />
        <Preloader onFinished={handlePreloaderFinished} />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[85] focus:rounded-sm focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-widest focus:text-[#0B0A10]"
        >
          Skip to main content
        </a>

        <Navbar
          activeSection={activeSection}
          onOpenSearch={() => setSearchOpen(true)}
          onNavigate={navigateToSection}
        />

        {isNotFound ? (
          <NotFound onGoHome={handleGoHome} />
        ) : (
          <main id="main-content" className="relative z-10">
            <Hero ready={heroReady} />
            <RecruiterStrip onOpenResume={() => setResumeOpen(true)} />
            <About />
            <MarqueeStrip />
            <Journey onOpenCertificate={setActiveCertificate} />
            <Projects
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
              onOpenCertificate={setActiveCertificate}
            />
            <GitHubSection />
            <Skills />
            <Certifications onOpenCertificate={setActiveCertificate} />
            <ContactFooter
              onOpenResume={() => setResumeOpen(true)}
              onCopyEmail={handleCopyEmail}
            />
          </main>
        )}

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectProject={handleSelectProjectFromSearch}
          onSelectCredential={(cred) => setActiveCertificate(cred)}
          onNavigateSection={navigateToSection}
          onOpenResume={() => setResumeOpen(true)}
          onCopyEmail={handleCopyEmail}
        />

        <AnimatePresence>
          {resumeOpen && (
            <Suspense fallback={null}>
              <ResumeModal onClose={() => setResumeOpen(false)} />
            </Suspense>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeCertificate && (
            <Suspense fallback={null}>
              <CertificateLightbox
                key={activeCertificate.id}
                credential={activeCertificate}
                onClose={() => setActiveCertificate(null)}
              />
            </Suspense>
          )}
        </AnimatePresence>

        {/* Copy Email Toast */}
        <AnimatePresence>
          {copiedToast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-6 right-6 z-[85] flex items-center gap-2.5 rounded-lg border border-emerald-500/40 bg-[#14121C]/95 px-4 py-3 text-xs font-medium text-emerald-200 shadow-2xl backdrop-blur-md"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Copied: {portfolioData.contact.emailAddress}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
