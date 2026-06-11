import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { haptic } from "../lib/telegram";
import { GameResult } from "./GameResult";

/**
 * Calm Tap: круг «дышит» (4с растёт, 6с сжимается).
 * Задача — нажимать в моменты смены фазы: конец вдоха и конец выдоха.
 * Игра мягкая: мимо ритма — не ошибка, просто подсказка.
 */
const CYCLE_MS = 10_000;
const BOUNDARIES = [0, 4000]; // старт вдоха и старт выдоха внутри цикла
const TOLERANCE_MS = 900;
const TARGET_HITS = 6;

export function CalmTap({ onDone }: { onDone: () => void }) {
  const startRef = useRef(performance.now());
  const [hits, setHits] = useState(0);
  const [taps, setTaps] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  function tap() {
    const t = (performance.now() - startRef.current) % CYCLE_MS;
    const inRhythm = BOUNDARIES.some(
      (b) => Math.min(Math.abs(t - b), CYCLE_MS - Math.abs(t - b)) < TOLERANCE_MS,
    );
    setTaps((n) => n + 1);
    if (inRhythm) {
      haptic("light");
      setFeedback("В ритме ✓");
      const next = hits + 1;
      setHits(next);
      if (next >= TARGET_HITS) setFinished(true);
    } else {
      setFeedback("Слушай ритм…");
    }
  }

  function restart() {
    startRef.current = performance.now();
    setHits(0);
    setTaps(0);
    setFeedback(null);
    setFinished(false);
  }

  if (finished) {
    return (
      <GameResult
        score={`${hits} попаданий в ритм из ${taps} нажатий`}
        onReplay={restart}
        onDone={onDone}
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-6 text-center">
      <p className="text-muted text-[14px] px-6">
        Нажимай на круг в конце вдоха и в конце выдоха. Дыши вместе с ним.
      </p>
      <button onClick={tap} className="relative w-64 h-64 flex items-center justify-center">
        <motion.span
          className="absolute w-44 h-44 rounded-full"
          style={{ background: "var(--color-accent-soft)" }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{
            duration: CYCLE_MS / 1000,
            times: [0, 0.4, 1],
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
        <motion.span
          className="absolute w-32 h-32 rounded-full"
          style={{ background: "var(--color-accent)", opacity: 0.85 }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{
            duration: CYCLE_MS / 1000,
            times: [0, 0.4, 1],
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
        <span className="relative text-white font-bold">Тап</span>
      </button>
      <div className="h-6 text-[15px] font-semibold text-accent">{feedback}</div>
      <div className="text-muted text-[13px]">
        В ритме: {hits} из {TARGET_HITS}
      </div>
    </div>
  );
}
