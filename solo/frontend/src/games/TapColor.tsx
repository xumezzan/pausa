import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { haptic } from "../lib/telegram";
import { GameResult } from "./GameResult";

type Cell = "green" | "red" | null;

const ROUND_SECONDS = 30;

function randomGrid(): Cell[] {
  return Array.from({ length: 9 }, () => {
    const r = Math.random();
    if (r < 0.35) return "green";
    if (r < 0.55) return "red";
    return null;
  });
}

/** Tap Color: нажимай только зелёные круги. Переключает импульс на внимание. */
export function TapColor({ onDone }: { onDone: () => void }) {
  const [grid, setGrid] = useState<Cell[]>(randomGrid);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const tick = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    const shuffle = setInterval(() => setGrid(randomGrid()), 1300);
    return () => {
      clearInterval(tick);
      clearInterval(shuffle);
    };
  }, [finished]);

  useEffect(() => {
    if (timeLeft <= 0) setFinished(true);
  }, [timeLeft]);

  function tap(idx: number) {
    const cell = grid[idx];
    if (!cell) return;
    if (cell === "green") {
      haptic("light");
      setScore((s) => s + 1);
    } else {
      setScore((s) => Math.max(0, s - 1));
    }
    setGrid((g) => g.map((c, i) => (i === idx ? null : c)));
  }

  function restart() {
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setGrid(randomGrid());
    setFinished(false);
  }

  if (finished) {
    return <GameResult score={`Счёт: ${score}`} onReplay={restart} onDone={onDone} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <span className="font-bold text-lg">Счёт: {score}</span>
        <span className="text-muted font-semibold">{timeLeft} c</span>
      </div>
      <p className="text-muted text-[14px] -mt-3">Нажимай зелёные. Красные — нельзя.</p>
      <div className="grid grid-cols-3 gap-3">
        {grid.map((cell, idx) => (
          <button
            key={idx}
            onClick={() => tap(idx)}
            className="aspect-square bg-card rounded-3xl shadow-soft flex items-center justify-center"
          >
            {cell && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-12 h-12 rounded-full"
                style={{
                  background:
                    cell === "green" ? "var(--color-success)" : "var(--color-impulse)",
                }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
