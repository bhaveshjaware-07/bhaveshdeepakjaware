import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, BookOpen, Github, Star, Users } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  useFailSafeInView,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import { SectionHeading } from './SectionHeading';

interface GitHubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  html_url: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  html_url: string;
  fork: boolean;
}

interface CachedGitHubData {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  cachedAt: number;
}

const CACHE_KEY = 'bj_github_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3572A5',
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Java: '#B07219',
  'C++': '#F34B7D',
  C: '#555555',
  Jupyter: '#DA5B0B',
  'Jupyter Notebook': '#DA5B0B',
};

function formatRepoDate(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function RepoCard({ repo, index }: { repo: GitHubRepo; index: number }) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(cardRef);
  const dotColor = repo.language ? LANGUAGE_COLORS[repo.language] || '#9186CE' : null;
  const formattedDate = formatRepoDate(repo.updated_at);

  return (
    <motion.a
      ref={cardRef}
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={isVisible ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      onViewportEnter={markVisible}
      transition={{
        duration: MOTION_DURATION.fast,
        delay: Math.min(index * MOTION_STAGGER, 0.4),
        ease: MOTION_EASE,
      }}
      className="group flex flex-col justify-between rounded-xl border border-white/12 bg-[#14121C] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#9186CE]/65 hover:shadow-[0_12px_36px_-12px_rgba(145,134,206,0.28)]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base sm:text-lg font-bold tracking-tight text-white group-hover:text-[#E4E2EE] break-words">
            {repo.name}
          </h3>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6E6A7D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9186CE]" />
        </div>

        {repo.description ? (
          <p className="mt-2.5 line-clamp-2 text-xs sm:text-sm leading-relaxed text-[#A6A2B5]">
            {repo.description}
          </p>
        ) : (
          <p className="mt-2.5 text-xs italic text-[#A6A2B5]">Public repository on GitHub</p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs text-[#A6A2B5]">
        <div className="flex items-center gap-3">
          {repo.language && dotColor && (
            <span className="inline-flex items-center gap-1.5 text-[#E4E2EE]">
              <motion.span
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { scale: 1 }}
                animate={
                  isVisible && !prefersReducedMotion
                    ? { scale: [1, 1.55, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.6, delay: 0.15 + index * 0.06, ease: MOTION_EASE }}
                style={{ backgroundColor: dotColor }}
                className="inline-block h-2.5 w-2.5 rounded-full"
              />
              <span>{repo.language}</span>
            </span>
          )}

          <span className="inline-flex items-center gap-1 tabular-nums">
            <Star className="h-3.5 w-3.5 text-[#9186CE]" />
            {repo.stargazers_count}
          </span>
        </div>

        {formattedDate && (
          <span className="text-[11px] text-[#A6A2B5] tabular-nums">Updated {formattedDate}</span>
        )}
      </div>
    </motion.a>
  );
}

export default function GitHubSection() {
  const prefersReducedMotion = useReducedMotion();
  const profileRef = useRef<HTMLDivElement>(null);
  const { isVisible: profileVisible, markVisible: markProfileVisible } =
    useFailSafeInView(profileRef);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadGitHub = async () => {
      try {
        const cachedRaw = window.sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw) as CachedGitHubData;
          if (
            parsed &&
            typeof parsed.cachedAt === 'number' &&
            Date.now() - parsed.cachedAt < CACHE_TTL_MS &&
            parsed.profile
          ) {
            if (!cancelled) {
              setProfile(parsed.profile);
              setRepos(Array.isArray(parsed.repos) ? parsed.repos : []);
              setLoading(false);
              setFailed(false);
            }
            return;
          }
        }
      } catch {
        // Ignore sessionStorage read/parse issues
      }

      try {
        const username = portfolioData.github.username;
        const [profileRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`, {
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`, {
            headers: { Accept: 'application/vnd.github+json' },
          }),
        ]);

        if (!profileRes.ok || !reposRes.ok) {
          throw new Error(`GitHub API error: ${profileRes.status} / ${reposRes.status}`);
        }

        const profileJson = (await profileRes.json()) as GitHubProfile;
        const reposJson = (await reposRes.json()) as GitHubRepo[];

        const sortedRepos = Array.isArray(reposJson)
          ? [...reposJson]
              .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
              .slice(0, 6)
          : [];

        if (!cancelled) {
          setProfile(profileJson);
          setRepos(sortedRepos);
          setLoading(false);
          setFailed(false);
        }

        try {
          const payload: CachedGitHubData = {
            profile: profileJson,
            repos: sortedRepos,
            cachedAt: Date.now(),
          };
          window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
        } catch {
          // Ignore sessionStorage quota issues
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
          setLoading(false);
        }
      }
    };

    loadGitHub();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="github" className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading
          outlined={portfolioData.github.headingOutlined}
          solid={portfolioData.github.headingSolid}
        />

        {loading ? (
          <div className="mt-12 space-y-6" aria-busy="true" aria-label="Loading GitHub repositories">
            <div className="h-24 rounded-xl border border-white/12 bg-[#14121C] animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[0, 1, 2].map((slot) => (
                <div
                  key={slot}
                  className="h-44 rounded-xl border border-white/12 bg-[#14121C] animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : failed || !profile || repos.length === 0 ? (
          <motion.div
            ref={profileRef}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={profileVisible ? { opacity: 1, y: 0 } : undefined}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            onViewportEnter={markProfileVisible}
            transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
            className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 rounded-2xl border border-white/12 bg-[#14121C] p-6 sm:p-8"
          >
            <div className="flex items-start gap-4">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`${portfolioData.brand.name} GitHub avatar`}
                  width={56}
                  height={56}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full border border-white/15 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#0B0A10] text-[#9186CE]">
                  <Github className="h-5 w-5" />
                </div>
              )}

              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  @{portfolioData.github.username}
                </h3>
                <p className="mt-1 text-sm text-[#A6A2B5]">
                  {profile?.bio
                    ? profile.bio
                    : 'Explore repositories, Python experiments, and open-source code directly on GitHub.'}
                </p>
                {profile && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#A6A2B5] tabular-nums">
                    <span>{profile.public_repos} public repos</span>
                    <span>·</span>
                    <span>{profile.followers} followers</span>
                  </div>
                )}
              </div>
            </div>

            <a
              href={portfolioData.github.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Github className="h-4 w-4" />
              View my GitHub profile
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </motion.div>
        ) : (
          <div className="mt-12 space-y-6">
            {/* GitHub Profile Summary Card */}
            <motion.div
              ref={profileRef}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={profileVisible ? { opacity: 1, y: 0 } : undefined}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              onViewportEnter={markProfileVisible}
              transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              className="flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-2xl border border-white/12 bg-[#14121C] p-6 sm:p-7"
            >
              <div className="flex items-start sm:items-center gap-4">
                <img
                  src={profile.avatar_url}
                  alt={`${profile.name || portfolioData.brand.name} GitHub avatar`}
                  width={64}
                  height={64}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-full border border-white/15 bg-[#0B0A10] object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      {profile.name || portfolioData.brand.name}
                    </h3>
                    <span className="text-xs font-medium text-[#9186CE]">@{profile.login}</span>
                  </div>
                  {profile.bio && (
                    <p className="mt-1 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#A6A2B5]">
                      {profile.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 sm:gap-6 shrink-0">
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <BookOpen className="h-4 w-4 text-[#9186CE]" />
                  <span className="font-display font-bold text-white tabular-nums">
                    {profile.public_repos}
                  </span>
                  <span className="text-[#A6A2B5]">Public repos</span>
                </div>

                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <Users className="h-4 w-4 text-[#9186CE]" />
                  <span className="font-display font-bold text-white tabular-nums">
                    {profile.followers}
                  </span>
                  <span className="text-[#A6A2B5]">Followers</span>
                </div>

                <a
                  href={profile.html_url || portfolioData.github.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-[#0B0A10]/70 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors whitespace-nowrap shrink-0"
                >
                  <Github className="h-4 w-4" />
                  View Profile
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>

            {/* 6 Most Recently Updated Repositories */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {repos.map((repo, idx) => (
                <RepoCard key={repo.id} repo={repo} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
