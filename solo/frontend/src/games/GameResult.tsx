import { motion } from "framer-motion";
import { BigActionButton } from "../components/BigActionButton";
import { randomPraise } from "../content/texts";
import { useAppStore } from "../store/store";

interface Props {
  score: string; // например «7 из 8»
  onReplay: () => void;
  onDone: () => void;
}

/** Общий финальный экран мини-игры: похвала без оценок и стыда. */
export function GameResult({ score, onReplay, onDone }: Props) {
  const gender = useAppStore((s) => s.profile.gender);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-6 py-10 text-center"
    >
      <div className="text-5xl">🌿</div>
      <div>
        <div className="text-2xl font-extrabold">{score}</div>
        <p className="text-muted text-[15px] mt-2">{randomPraise(gender)}</p>
      </div>
      <div className="flex flex-col gap-3 w-full">
        <BigActionButton label="Ещё раз" emoji="🔄" onClick={onReplay} />
        <BigActionButton label="Готово" variant="primary" onClick={onDone} />
      </div>
    </motion.div>
  );
}
