import { useState } from "react";
import { motion } from "framer-motion";
import { haptic } from "../lib/telegram";
import { GameResult } from "./GameResult";

const PAIRS: [string, string][] = [
  ["🙂", "😉"],
  ["🌸", "🌺"],
  ["🐱", "🐯"],
  ["⭐", "✨"],
  ["🍎", "🍅"],
  ["🔵", "🟣"],
  ["🌙", "☁️"],
];

const SIZES = [9, 16, 25]; // 3 раунда: сетка растёт

function makeRound(roundIdx: number) {
  const [base, odd] = PAIRS[Math.floor(Math.random() * PAIRS.length)];
  const size = SIZES[roundIdx];
  return { base, odd, size, oddIdx: Math.floor(Math.random() * size) };
}

/** Find Odd: найди отличающийся элемент. Тренирует фокус. */
export function FindOdd({ onDone }: { onDone: () => void }) {
  const [round, setRound] = useState(0);
  const [{ base, odd, size, oddIdx }, setState] = useState(() => makeRound(0));
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  function tap(idx: number) {
    if (idx === oddIdx) {
      haptic("medium");
      if (round >= SIZES.length - 1) {
        setFinished(true);
      } else {
        setRound(round + 1);
        setState(makeRound(round + 1));
      }
    } else {
      setWrongIdx(idx);
      setTimeout(() => setWrongIdx(null), 350);
    }
  }

  function restart() {
    setRound(0);
    setState(makeRound(0));
    setFinished(false);
  }

  if (finished) {
    return <GameResult score="Все 3 раунда!" onReplay={restart} onDone={onDone} />;
  }

  const cols = Math.sqrt(size);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <span className="font-bold text-lg">Найди другой</span>
        <span className="text-muted font-semibold text-[14px]">
          Раунд {round + 1} из {SIZES.length}
        </span>
      </div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: size }, (_, idx) => (
          <motion.button
            key={`${round}-${idx}`}
            onClick={() => tap(idx)}
            animate={wrongIdx === idx ? { x: [-6, 6, -4, 4, 0] } : {}}
            transition={{ duration: 0.3 }}
            className="aspect-square bg-card rounded-2xl shadow-soft flex items-center justify-center text-2xl"
          >
            {idx === oddIdx ? odd : base}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
