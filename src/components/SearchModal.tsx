import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Hash,
  Search,
  X,
} from 'lucide-react';
import { CredentialItem, portfolioData, ProjectItem } from '@/data/portfolio';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onSelectCredential: (credential: CredentialItem) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenResume: () => void;
  onCopyEmail: () => void;
}

interface PaletteEntry {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  kind: 'action' | 'section' | 'project' | 'credential' | 'journey' | 'skill';
  action: () => void;
}

export function SearchModal({
  open,
  onClose,
  onSelectProject,
  onSelectCredential,
  onNavigateSection,
  onOpenResume,
  onCopyEmail,
}: SearchModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const entries = useMemo<PaletteEntry[]>(() => {
    const items: PaletteEntry[] = [];

    // Quick Actions
    items.push({
      id: 'action-view-resume',
      group: 'Action',
      title: 'View resume',
      subtitle: 'Open full-screen PDF resume viewer',
      kind: 'action',
      action: () => {
        onClose();
        onOpenResume();
      },
    });

    items.push({
      id: 'action-download-resume',
      group: 'Action',
      title: 'Download resume',
      subtitle: 'Download Bhavesh_Jaware_Resume.pdf',
      kind: 'action',
      action: () => {
        onClose();
        const link = document.createElement('a');
        link.href = portfolioData.hero.resumeUrl;
        link.download = 'Bhavesh_Jaware_Resume.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
      },
    });

    if (portfolioData.hero.githubUrl) {
      items.push({
        id: 'action-open-github',
        group: 'Action',
        title: 'Open GitHub',
        subtitle: portfolioData.hero.githubUrl,
        kind: 'action',
        action: () => {
          onClose();
          window.open(portfolioData.hero.githubUrl, '_blank', 'noopener,noreferrer');
        },
      });
    }

    if (portfolioData.hero.linkedinUrl) {
      items.push({
        id: 'action-open-linkedin',
        group: 'Action',
        title: 'Open LinkedIn',
        subtitle: portfolioData.hero.linkedinUrl,
        kind: 'action',
        action: () => {
          onClose();
          window.open(portfolioData.hero.linkedinUrl, '_blank', 'noopener,noreferrer');
        },
      });
    }

    items.push({
      id: 'action-copy-email',
      group: 'Action',
      title: 'Copy email',
      subtitle: portfolioData.contact.emailAddress,
      kind: 'action',
      action: () => {
        onClose();
        onCopyEmail();
      },
    });

    // Sections
    [
      { id: 'hero', label: 'Hero / Top', subtitle: 'Intro and spotlight' },
      ...portfolioData.navLinks.map((link) => ({
        id: link.id,
        label: link.label,
        subtitle: `Jump to #${link.id} section`,
      })),
    ].forEach((sec) => {
      items.push({
        id: `section-${sec.id}`,
        group: 'Section',
        title: sec.label,
        subtitle: sec.subtitle,
        kind: 'section',
        action: () => {
          onClose();
          onNavigateSection(sec.id);
        },
      });
    });

    // Projects
    portfolioData.projects.items.forEach((project) => {
      items.push({
        id: `project-${project.id}`,
        group: `Project · ${project.category}`,
        title: project.title,
        subtitle: project.techStack.join(' · '),
        kind: 'project',
        action: () => {
          onClose();
          onSelectProject(project);
        },
      });
    });

    // Credentials
    portfolioData.credentials.items.forEach((cred) => {
      items.push({
        id: `cred-${cred.id}`,
        group: `Credential · ${cred.typeLabel}`,
        title: cred.title,
        subtitle: cred.date ? `${cred.issuer} · ${cred.date}` : cred.issuer,
        kind: 'credential',
        action: () => {
          onClose();
          if (cred.pdfUrl || cred.imageSrc) {
            onSelectCredential(cred);
          } else {
            onNavigateSection('certifications');
          }
        },
      });
    });

    // Journey & Skills
    portfolioData.journey.items.forEach((step) => {
      items.push({
        id: `journey-${step.id}`,
        group: step.type === 'internship' ? 'Experience' : 'Education',
        title: step.role,
        subtitle: `${step.organization} · ${step.period}`,
        kind: 'journey',
        action: () => {
          onClose();
          onNavigateSection('experience');
        },
      });
    });

    portfolioData.skills.groups.forEach((group) => {
      items.push({
        id: `skill-${group.category}`,
        group: 'Skills',
        title: group.category,
        subtitle: group.items.map((item) => item.name).join(', '),
        kind: 'skill',
        action: () => {
          onClose();
          onNavigateSection('skills');
        },
      });
    });

    return items;
  }, [
    onClose,
    onCopyEmail,
    onNavigateSection,
    onOpenResume,
    onSelectCredential,
    onSelectProject,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 12);
    return entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q)
    );
  }, [entries, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const executeEntry = useCallback(
    (entry: PaletteEntry | undefined) => {
      if (!entry) return;
      entry.action();
    },
    []
  );

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    const previousActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev + 1) % filtered.length : 0
        );
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
        return;
      }

      if (e.key === 'Enter' && document.activeElement === inputRef.current) {
        e.preventDefault();
        executeEntry(filtered[activeIndex]);
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousActive?.focus?.();
    };
  }, [open, onClose, filtered, activeIndex, executeEntry]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-palette-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const renderIcon = (entry: PaletteEntry) => {
    if (entry.id === 'action-copy-email') return <Copy className="h-4 w-4 shrink-0 text-[#9186CE]" />;
    if (entry.id === 'action-download-resume') return <Download className="h-4 w-4 shrink-0 text-[#9186CE]" />;
    if (entry.id === 'action-view-resume') return <FileText className="h-4 w-4 shrink-0 text-[#9186CE]" />;
    if (entry.kind === 'action') return <ExternalLink className="h-4 w-4 shrink-0 text-[#9186CE]" />;
    if (entry.kind === 'section') return <Hash className="h-4 w-4 shrink-0 text-[#9186CE]" />;
    if (entry.kind === 'project') return <FolderGit2 className="h-4 w-4 shrink-0 text-[#9186CE]" />;
    if (entry.kind === 'credential') return <Award className="h-4 w-4 shrink-0 text-[#9186CE]" />;
    return <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6E6A7D]" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/78 backdrop-blur-md px-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            initial={prefersReducedMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#14121C] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/12 px-5 py-4">
              <Search className="h-4 w-4 text-[#9186CE] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sections, projects, certificates, or actions..."
                aria-label="Command palette search"
                className="w-full bg-transparent text-sm text-white placeholder:text-[#6E6A7D] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A6A2B5] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-3">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#A6A2B5]">
                  No matching commands or entries for "{query}".
                </p>
              ) : (
                <ul ref={listRef} role="listbox" aria-label="Command palette results" className="space-y-1">
                  {filtered.map((entry, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={entry.id} data-palette-index={idx}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => executeEntry(entry)}
                          className={`group flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#9186CE]/18 border border-[#9186CE]/45'
                              : 'border border-transparent hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            {renderIcon(entry)}
                            <div className="min-w-0">
                              <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#9186CE]">
                                {entry.group}
                              </span>
                              <span className="mt-0.5 block truncate text-sm font-medium text-white">
                                {entry.title}
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-[#A6A2B5]">
                                {entry.subtitle}
                              </span>
                            </div>
                          </div>
                          <ArrowUpRight
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive ? 'text-white' : 'text-[#6E6A7D] group-hover:text-white'
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0B0A10]/70 px-5 py-2.5 text-[11px] text-[#A6A2B5]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>Esc Close</span>
              </div>
              <span>Cmd / Ctrl + K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
