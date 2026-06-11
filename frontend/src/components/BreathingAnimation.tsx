import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  cycles?: number;
  onDone?: () => void;
}

type Phase = "inhale" | "hold" | "exhale";

const PHASES: { phase: Phase; seconds: number; label: string }[] = [
  { phase: "inhale", seconds: 4, label: "Вдох" },
  { phase: "hold", seconds: 2, label: "Пауза" },
  { phase: "exhale", seconds: 6, label: "Выдох" },
];

/**
 * Дыхательный круг: вдох 4с → пауза 2с → выдох 6с, по умолчанию 3 круга.
 * Круг растёт на вдохе и сжимается на выдохе.
 */
export function BreathingAnimation({ cycles = 3, onDone }: Props) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [cycle, setCycle] = useState(1);
  const [done, setDone] = useState(false);

  const current = PHASES[phaseIdx];

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => {
      if (phaseIdx < PHASES.length - 1) {
        setPhaseIdx(phaseIdx + 1);
      } else if (cycle < cycles) {
        setCycle(cycle + 1);
        setPhaseIdx(0);
      } else {
        setDone(true);
        onDone?.();
      }
    }, current.seconds * 1000);
    return () => clearTimeout(t);
  }, [phaseIdx, cycle, done, cycles, onDone, current.seconds]);

  const scale = current.phase === "inhale" ? 1.35 : current.phase === "hold" ? 1.35 : 1;

  return (
    <div className="flex flex-col items-center gap-8 py-6">
      <div className="relative flex items-center justify-center w-56 h-56">
        <motion.div
          className="absolute w-40 h-40 rounded-full"
          style={{ background: "var(--color-accent-soft)" }}
          animate={{ scale: done ? 1 : scale }}
          transition={{ duration: current.seconds, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-28 h-28 rounded-full"
          style={{ background: "var(--color-accent)", opacity: 0.85 }}
          animate={{ scale: done ? 1 : scale }}
          transition={{ duration: current.seconds, ease: "easeInOut" }}
        />
        <span className="relative text-white font-bold text-lg">
          {done ? "Готово" : current.label}
        </span>
      </div>
      <div className="text-muted text-[14px] font-medium">
        {done ? "Дыхание выровнялось" : `Круг ${cycle} из ${cycles}`}
      </div>
    </div>
  );
}
