import { useEffect, useState } from "react";
import { haptic } from "../lib/telegram";
import { GameResult } from "./GameResult";

const ROUNDS = 3;
const SHOW_MS = 3000;

const randomDigits = () =>
  Array.from({ length: 5 }, () => Math.floor(Math.random() * 10)).join("");

/** Memory Flash: запомни 5 чисел за 3 секунды. Занимает рабочую память. */
export function MemoryFlash({ onDone }: { onDone: () => void }) {
  const [round, setRound] = useState(1);
  const [digits, setDigits] = useState(randomDigits);
  const [phase, setPhase] = useState<"show" | "input" | "feedback">("show");
  const [input, setInput] = useState("");
  const [correct, setCorrect] = useState(0);
  const [wasRight, setWasRight] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (phase !== "show") return;
    const t = setTimeout(() => setPhase("input"), SHOW_MS);
    return () => clearTimeout(t);
  }, [phase, round]);

  function submit() {
    const right = input === digits;
    if (right) {
      haptic("medium");
      setCorrect((c) => c + 1);
    }
    setWasRight(right);
    setPhase("feedback");
  }

  function next() {
    if (round >= ROUNDS) {
      setFinished(true);
      return;
    }
    setRound((r) => r + 1);
    setDigits(randomDigits());
    setInput("");
    setPhase("show");
  }

  function restart() {
    setRound(1);
    setDigits(randomDigits());
    setInput("");
    setCorrect(0);
    setPhase("show");
    setFinished(false);
  }

  if (finished) {
    return (
      <GameResult score={`${correct} из ${ROUNDS}`} onReplay={restart} onDone={onDone} />
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-6 text-center">
      <span className="text-muted font-semibold text-[14px]">
        Раунд {round} из {ROUNDS}
      </span>

      {phase === "show" && (
        <>
          <p className="text-muted text-[14px]">Запоминай…</p>
          <div className="text-5xl font-extrabold tracking-[0.3em]">{digits}</div>
        </>
      )}

      {phase === "input" && (
        <>
          <p className="text-muted text-[14px]">Что там было?</p>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 5))}
            inputMode="numeric"
            autoFocus
            className="bg-card rounded-2xl px-5 py-4 text-3xl font-bold tracking-[0.3em] text-center w-56 shadow-soft outline-none"
          />
          <button
            onClick={submit}
            disabled={input.length < 5}
            className="bg-accent disabled:opacity-40 text-white font-semibold rounded-2xl px-8 py-3.5"
          >
            Проверить
          </button>
        </>
      )}

      {phase === "feedback" && (
        <>
          <div className="text-4xl">{wasRight ? "✅" : "🌊"}</div>
          <p className="text-[15px] font-semibold">
            {wasRight ? "Точно!" : `Было: ${digits}`}
          </p>
          <button
            onClick={next}
            className="bg-accent text-white font-semibold rounded-2xl px-8 py-3.5"
          >
            {round >= ROUNDS ? "Итог" : "Дальше"}
          </button>
        </>
      )}
    </div>
  );
}
