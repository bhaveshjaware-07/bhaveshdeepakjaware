import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Github,
  ImageOff,
  Play,
  Terminal,
} from 'lucide-react';
import {
  CredentialItem,
  portfolioData,
  ProjectItem,
  ProjectScreenshot,
} from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  useFailSafeInView,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import { SectionHeading } from './SectionHeading';
import { DemoVideoModal, ProjectModal, ScreenshotLightbox } from './ProjectModal';

interface ProjectsProps {
  selectedProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem | null) => void;
  onOpenCertificate?: (credential: CredentialItem) => void;
}

const SLIDE_DURATION_MS = 4500;

function FeaturedScreenshotCarousel({
  screenshots,
  projectTitle,
  onOpenLightbox,
}: {
  screenshots: ProjectScreenshot[];
  projectTitle: string;
  onOpenLightbox: (index: number) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (screenshots.length <= 1 || isPaused || prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % screenshots.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(interval);
  }, [screenshots.length, isPaused, prefersReducedMotion]);

  if (screenshots.length === 0) {
    return (
      <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-white/12 bg-[#0B0A10] p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/12 bg-[#14121C] text-[#9186CE]">
          <ImageOff className="h-5 w-5" />
        </div>
        <p className="mt-4 font-display text-sm font-bold tracking-tight text-white">
          Screenshots not uploaded yet
        </p>
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#6E6A7D]">
          Add game screenshots to /public/projects/memory-puzzle/ to display the interactive carousel here.
        </p>
      </div>
    );
  }

  const current = screenshots[activeIndex];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || screenshots.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) {
        setActiveIndex((prev) => (prev + 1) % screenshots.length);
      } else {
        setActiveIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="flex h-full flex-col justify-between rounded-xl border border-white/12 bg-[#0B0A10] overflow-hidden"
    >
      <div
        data-cursor="view"
        className="group relative aspect-[16/10] w-full overflow-hidden bg-[#0B0A10]"
      >
        <button
          type="button"
          onClick={() => onOpenLightbox(activeIndex)}
          aria-label={`Open ${projectTitle} screenshot ${activeIndex + 1} in lightbox`}
          className="relative block h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#9186CE]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={current.id}
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              loading="lazy"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              className="h-full w-full object-contain bg-[#0B0A10] transition-transform duration-300 group-hover:scale-105"
            />
          </AnimatePresence>
          <span className="pointer-events-none absolute right-3 bottom-3 rounded border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
            Click to enlarge
          </span>
        </button>

        {screenshots.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length)
              }
              aria-label="Previous screenshot"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-sm hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % screenshots.length)}
              aria-label="Next screenshot"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-sm hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Carousel Progress Indicator (scaleX transform only) */}
      {screenshots.length > 1 && (
        <div className="h-[2px] w-full bg-white/10 overflow-hidden" aria-hidden="true">
          {!prefersReducedMotion && !isPaused ? (
            <motion.div
              key={`progress-${activeIndex}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
              style={{ transformOrigin: '0% 50%' }}
              className="h-full w-full bg-[#9186CE]"
            />
          ) : (
            <div
              style={{
                transform: `scaleX(${(activeIndex + 1) / screenshots.length})`,
                transformOrigin: '0% 50%',
              }}
              className="h-full w-full bg-[#9186CE]/65"
            />
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
        <p className="min-w-0 flex-1 truncate text-xs text-[#A6A2B5]">{current.caption}</p>
        {screenshots.length > 1 && (
          <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Select screenshot">
            {screenshots.map((shot, idx) => (
              <button
                key={shot.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Screenshot ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-colors cursor-pointer ${
                  idx === activeIndex ? 'w-5 bg-[#9186CE]' : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FeaturedProjectCard({
  project,
  onSelectProject,
  onOpenLightbox,
  onOpenDemoVideo,
}: {
  project: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onOpenLightbox: (index: number) => void;
  onOpenDemoVideo: (url: string, title: string) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(cardRef);

  return (
    <motion.article
      ref={cardRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      animate={isVisible ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      onViewportEnter={markVisible}
      transition={{ duration: MOTION_DURATION.medium, ease: MOTION_EASE }}
      className="mt-12 rounded-2xl border border-white/12 bg-[#14121C] p-6 sm:p-8 lg:p-10 transition-colors duration-300 hover:border-[#9186CE]/65 shadow-[0_20px_60px_-24px_rgba(145,134,206,0.2)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-6">
          <FeaturedScreenshotCarousel
            screenshots={project.screenshots || []}
            projectTitle={project.title}
            onOpenLightbox={onOpenLightbox}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            {project.badge && (
              <span className="inline-block rounded border border-[#9186CE]/40 bg-[#9186CE]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8C1F0]">
                {project.badge}
              </span>
            )}

            <h3 className="mt-4 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {project.title}
            </h3>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {(project.tags || project.techStack).map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-white/12 bg-[#0B0A10] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E4E2EE]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A6A2B5]">
              {project.shortDescription}
            </p>

            {project.verifiedFeatures && project.verifiedFeatures.length > 0 && (
              <div className="mt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E6A7D]">
                  Implemented Features
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {project.verifiedFeatures.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md border border-white/10 bg-[#0B0A10]/85 px-2.5 py-1 text-xs text-[#E4E2EE]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-7 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="group/btn inline-flex items-center gap-2 rounded-sm bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors cursor-pointer"
              >
                View Details
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:rotate-45" />
              </button>

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors"
                >
                  <Github className="h-4 w-4" />
                  View Code
                </a>
              )}

              {project.demoVideoUrl && (
                <button
                  type="button"
                  onClick={() => onOpenDemoVideo(project.demoVideoUrl!, project.title)}
                  className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Watch Demo
                </button>
              )}
            </div>

            {project.runtimeNote && (
              <p className="mt-3.5 inline-flex items-center gap-2 text-xs text-[#6E6A7D]">
                <Terminal className="h-3.5 w-3.5 text-[#9186CE]" />
                <span>{project.runtimeNote}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function CourseProjectCard({
  project,
  index,
  onSelectProject,
}: {
  project: ProjectItem;
  index: number;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(cardRef);

  return (
    <motion.div
      ref={cardRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      animate={isVisible ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      onViewportEnter={markVisible}
      transition={{
        duration: MOTION_DURATION.fast,
        delay: index * MOTION_STAGGER,
        ease: MOTION_EASE,
      }}
      className="flex"
    >
      <button
        type="button"
        data-cursor="view"
        onClick={() => onSelectProject(project)}
        className="group flex w-full flex-col justify-between rounded-xl border border-white/12 bg-[#14121C] p-6 sm:p-7 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#9186CE]/70 hover:shadow-[0_14px_38px_-12px_rgba(145,134,206,0.34)] focus-visible:outline-2 focus-visible:outline-[#9186CE] cursor-pointer"
      >
        <div className="w-full">
          <span className="inline-block rounded border border-white/12 bg-[#0B0A10] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9186CE]">
            {project.badge || 'Course project · Great Learning'}
          </span>

          <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-white group-hover:text-[#E6E2FA] transition-colors">
            {project.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded border border-white/10 bg-[#0B0A10]/80 px-2 py-0.5 text-[11px] font-medium text-[#E4E2EE]"
              >
                {tech}
              </span>
            ))}
          </div>

          <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-[#A6A2B5]">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-6 flex w-full items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white group-hover:text-[#9186CE] transition-colors">
          <span>View details</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:rotate-45" />
        </div>
      </button>
    </motion.div>
  );
}

export default function Projects({
  selectedProject,
  onSelectProject,
  onOpenCertificate,
}: ProjectsProps) {
  const [lightboxData, setLightboxData] = useState<{
    screenshots: ProjectScreenshot[];
    index: number;
    title: string;
  } | null>(null);
  const [demoVideo, setDemoVideo] = useState<{ url: string; title: string } | null>(null);

  const featuredProject = portfolioData.projects.items.find((p) => p.featured);
  const courseProjects = portfolioData.projects.items.filter((p) => !p.featured);

  return (
    <section id="projects" className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading
          outlined={portfolioData.projects.headingOutlined}
          solid={portfolioData.projects.headingSolid}
        />

        {featuredProject && (
          <FeaturedProjectCard
            project={featuredProject}
            onSelectProject={onSelectProject}
            onOpenLightbox={(index) => {
              if ((featuredProject.screenshots || []).length > 0) {
                setLightboxData({
                  screenshots: featuredProject.screenshots || [],
                  index,
                  title: featuredProject.title,
                });
              }
            }}
            onOpenDemoVideo={(url, title) => setDemoVideo({ url, title })}
          />
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {courseProjects.map((project, idx) => (
            <CourseProjectCard
              key={project.id}
              project={project}
              index={idx}
              onSelectProject={onSelectProject}
            />
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => onSelectProject(null)}
            onOpenCertificate={onOpenCertificate}
            onOpenDemoVideo={(url, title) => setDemoVideo({ url, title })}
            onOpenScreenshotLightbox={(screenshots, index) =>
              setLightboxData({
                screenshots,
                index,
                title: selectedProject.title,
              })
            }
          />
        )}
      </AnimatePresence>

      {/* Screenshot Lightbox */}
      <AnimatePresence>
        {lightboxData && lightboxData.screenshots.length > 0 && (
          <ScreenshotLightbox
            screenshots={lightboxData.screenshots}
            initialIndex={lightboxData.index}
            projectTitle={lightboxData.title}
            onClose={() => setLightboxData(null)}
          />
        )}
      </AnimatePresence>

      {/* Demo Video Modal */}
      <AnimatePresence>
        {demoVideo && (
          <DemoVideoModal
            url={demoVideo.url}
            title={demoVideo.title}
            onClose={() => setDemoVideo(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
