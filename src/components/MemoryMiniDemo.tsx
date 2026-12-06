import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw, Trophy } from 'lucide-react';
import { MOTION_EASE } from '@/lib/motion';

interface CardState {
  id: number;
  letter: string;
  matched: boolean;
}

const LETTERS = ['S', 'P', 'R', 'O', 'X', 'T', 'W', 'G'] as const;
const BEST_TIME_KEY = 'bj_memory_demo_best_sec_v1';

function createShuffledDeck(): CardState[] {
  const pool = [...LETTERS, ...LETTERS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.map((letter, idx) => ({
    id: idx,
    letter,
    matched: false,
  }));
}

function readBestTime(): number | null {
  try {
    const raw = window.localStorage.getItem(BEST_TIME_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeBestTime(seconds: number): void {
  try {
    window.localStorage.setItem(BEST_TIME_KEY, String(seconds));
  } catch {
    // Ignore localStorage unavailability
  }
}

export function MemoryMiniDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [cards, setCards] = useState<CardState[]>(() => createShuffledDeck());
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [newRecord, setNewRecord] = useState(false);
  const [bestTime, setBestTime] = useState<number | null>(() =>
    typeof window === 'undefined' ? null : readBestTime()
  );
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running || won) return;
    const timer = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, won]);

  const handleRestart = useCallback(() => {
    setCards(createShuffledDeck());
    setFlippedIds([]);
    setLocked(false);
    setMoves(0);
    setSeconds(0);
    setRunning(false);
    setWon(false);
    setNewRecord(false);
    startTimeRef.current = null;
  }, []);

  const handleCardClick = (cardIndex: number) => {
    if (locked || won) return;
    const target = cards[cardIndex];
    if (!target || target.matched || flippedIds.includes(target.id)) return;

    if (!running) {
      startTimeRef.current = Date.now();
      setRunning(true);
    }

    const nextFlipped = [...flippedIds, target.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);

      const [firstId, secondId] = nextFlipped;
      const firstCard = cards.find((c) => c.id === firstId);
      const secondCard = cards.find((c) => c.id === secondId);

      if (firstCard && secondCard && firstCard.letter === secondCard.letter) {
        window.setTimeout(() => {
          setCards((prev) => {
            const updated = prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
            );
            const allMatched = updated.every((c) => c.matched);
            if (allMatched) {
              setWon(true);
              setRunning(false);
              const elapsedSec = startTimeRef.current
                ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
                : Math.max(1, seconds);
              setSeconds(elapsedSec);
              const currentBest = readBestTime();
              if (currentBest === null || elapsedSec < currentBest) {
                writeBestTime(elapsedSec);
                setBestTime(elapsedSec);
                setNewRecord(true);
              }
            }
            return updated;
          });
          setFlippedIds([]);
          setLocked(false);
        }, prefersReducedMotion ? 180 : 280);
      } else {
        window.setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, prefersReducedMotion ? 450 : 700);
      }
    }
  };

  return (
    <div className="space-y-5">
      <p className="rounded-lg border border-[#9186CE]/30 bg-[#9186CE]/10 px-4 py-3 text-xs sm:text-sm leading-relaxed text-[#E4E2EE]">
        Web mini-demo of the idea behind my Python/Pygame project. The original game runs locally.
      </p>

      {/* HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#0B0A10] px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
          <div>
            <span className="text-[#A6A2B5] uppercase tracking-[0.14em] text-[10px] block">
              Moves
            </span>
            <span className="font-display font-bold text-white tabular-nums">{moves}</span>
          </div>

          <div>
            <span className="text-[#A6A2B5] uppercase tracking-[0.14em] text-[10px] block">
              Time
            </span>
            <span className="font-display font-bold text-white tabular-nums">{seconds}s</span>
          </div>

          <div>
            <span className="text-[#A6A2B5] uppercase tracking-[0.14em] text-[10px] block">
              Best Time
            </span>
            <span className="font-display font-bold text-[#9186CE] tabular-nums">
              {bestTime !== null ? `${bestTime}s` : '—'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-[#14121C] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>
      </div>

      {/* Win Banner */}
      {won && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-200"
        >
          <div className="flex items-center gap-2.5">
            <Trophy className="h-4 w-4 text-emerald-300 shrink-0" />
            <span>
              Board cleared in <strong>{moves}</strong> moves and{' '}
              <strong>{Math.max(1, seconds)}s</strong>
              {newRecord ? ' — New best time!' : '.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="rounded-sm bg-emerald-400 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0A10] hover:bg-white transition-colors cursor-pointer"
          >
            Play Again
          </button>
        </div>
      )}

      {/* 4x4 Grid */}
      <div
        className="mx-auto grid max-w-md grid-cols-4 gap-2.5 sm:gap-3"
        style={!prefersReducedMotion ? { perspective: 900 } : undefined}
        role="grid"
        aria-label="4 by 4 memory puzzle card grid"
      >
        {cards.map((card, index) => {
          const isFlipped = card.matched || flippedIds.includes(card.id);
          const label = card.matched
            ? `Card ${index + 1}, letter ${card.letter}, matched`
            : isFlipped
            ? `Card ${index + 1}, letter ${card.letter}, face up`
            : `Card ${index + 1}, face down`;

          if (prefersReducedMotion) {
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(index)}
                disabled={card.matched || locked}
                aria-label={label}
                aria-pressed={isFlipped}
                className={`relative aspect-square rounded-xl border text-xl sm:text-2xl font-display font-extrabold transition-opacity duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9186CE] ${
                  card.matched
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                    : isFlipped
                    ? 'border-[#9186CE] bg-[#9186CE]/20 text-white'
                    : 'border-white/15 bg-[#0B0A10] text-transparent hover:border-[#9186CE]/60'
                }`}
              >
                <span className={isFlipped ? 'opacity-100' : 'opacity-0'}>
                  {card.letter}
                </span>
              </button>
            );
          }

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(index)}
              disabled={card.matched}
              aria-label={label}
              aria-pressed={isFlipped}
              className="relative aspect-square w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9186CE] rounded-xl"
            >
              <motion.div
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.36, ease: MOTION_EASE }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative h-full w-full"
              >
                {/* Back Face */}
                <span
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 flex items-center justify-center rounded-xl border border-white/15 bg-[#0B0A10] text-xs font-semibold text-[#6E6A7D] transition-colors hover:border-[#9186CE]/70"
                >
                  ?
                </span>

                {/* Front Face */}
                <span
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className={`absolute inset-0 flex items-center justify-center rounded-xl border font-display text-xl sm:text-2xl font-extrabold ${
                    card.matched
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-[#9186CE] bg-[#9186CE]/20 text-white'
                  }`}
                >
                  {card.letter}
                </span>
              </motion.div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
