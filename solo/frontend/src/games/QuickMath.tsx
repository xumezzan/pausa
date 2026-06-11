import { useState } from "react";
import { haptic } from "../lib/telegram";
import { GameResult } from "./GameResult";

const QUESTIONS = 8;

interface Question {
  text: string;
  answer: number;
  options: number[];
}

function makeQuestion(): Question {
  const kind = Math.floor(Math.random() * 3);
  let a: number, b: number, answer: number, text: string;
  if (kind === 0) {
    a = 2 + Math.floor(Math.random() * 18);
    b = 2 + Math.floor(Math.random() * 18);
    answer = a + b;
    text = `${a} + ${b}`;
  } else if (kind === 1) {
    a = 5 + Math.floor(Math.random() * 20);
    b = 2 + Math.floor(Math.random() * (a - 2));
    answer = a - b;
    text = `${a} − ${b}`;
  } else {
    a = 2 + Math.floor(Math.random() * 8);
    b = 2 + Math.floor(Math.random() * 8);
    answer = a * b;
    text = `${a} × ${b}`;
  }

  const options = new Set<number>([answer]);
  while (options.size < 4) {
    const delta = (1 + Math.floor(Math.random() * 4)) * (Math.random() < 0.5 ? -1 : 1);
    if (answer + delta > 0) options.add(answer + delta);
  }
  return { text, answer, options: [...options].sort(() => Math.random() - 0.5) };
}

/** Quick Math: простые примеры — мозг переключается на счёт. */
export function QuickMath({ onDone }: { onDone: () => void }) {
  const [num, setNum] = useState(1);
  const [q, setQ] = useState(makeQuestion);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  function answer(option: number) {
    if (picked !== null) return;
    setPicked(option);
    if (option === q.answer) {
      haptic("light");
      setCorrect((c) => c + 1);
    }
    setTimeout(() => {
      if (num >= QUESTIONS) {
        setFinished(true);
      } else {
        setNum((n) => n + 1);
        setQ(makeQuestion());
        setPicked(null);
      }
    }, 450);
  }

  function restart() {
    setNum(1);
    setQ(makeQuestion());
    setCorrect(0);
    setPicked(null);
    setFinished(false);
  }

  if (finished) {
    return (
      <GameResult score={`${correct} из ${QUESTIONS}`} onReplay={restart} onDone={onDone} />
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 py-6">
      <span className="text-muted font-semibold text-[14px]">
        {num} из {QUESTIONS}
      </span>
      <div className="text-5xl font-extrabold">{q.text}</div>
      <div className="grid grid-cols-2 gap-3 w-full">
        {q.options.map((option) => {
          const isPicked = picked === option;
          const showRight = picked !== null && option === q.answer;
          return (
            <button
              key={option}
              onClick={() => answer(option)}
              className="rounded-3xl py-5 text-2xl font-bold shadow-soft transition-colors"
              style={{
                background: showRight
                  ? "var(--color-success-soft)"
                  : isPicked
                    ? "var(--color-impulse-soft)"
                    : "var(--color-card)",
                color: showRight ? "var(--color-success)" : "var(--color-ink)",
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
