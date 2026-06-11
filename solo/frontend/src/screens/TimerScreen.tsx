import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { useAppStore } from "../store/store";
import { haptic } from "../lib/telegram";

const PRESETS = [1, 3, 5, 10, 20]; // минуты

/** Таймер «переждать волну»: выбери время и просто дождись. */
export function TimerScreen() {
  const navigate = useNavigate();
  const recordMinutes = useAppStore((s) => s.recordMinutes);
  const notify = useAppStore((s) => s.notify);

  const [total, setTotal] = useState<number | null>(null); // секунды
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (total === null || left <= 0) return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [total, left]);

  useEffect(() => {
    if (total !== null && left === 0) {
      recordMinutes(Math.round(total / 60));
      notify("Волна прошла мимо. Это контроль. 🌿");
      navigate(-1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, total]);

  if (total === null) {
    return (
      <Page>
        <ScreenHeader title="Таймер" />
        <p className="text-muted text-[14px] mt-1 mb-5">
          Не нужно «никогда больше». Просто отложи. Волна спадает сама.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {PRESETS.map((m) => (
            <button
              key={m}
              onClick={() => {
                haptic("light");
                setTotal(m * 60);
                setLeft(m * 60);
              }}
              className="bg-card rounded-3xl py-7 shadow-soft active:bg-accent-soft transition-colors"
            >
              <span className="text-3xl font-extrabold">{m}</span>
              <span className="block text-[13px] text-muted mt-1">
                {m === 1 ? "минута" : m < 5 ? "минуты" : "минут"}
              </span>
            </button>
          ))}
        </div>
      </Page>
    );
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const progress = 1 - left / total;

  return (
    <Page>
      <div className="min-h-dvh flex flex-col items-center justify-center gap-10 -mt-10">
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-line)" strokeWidth="6" />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={Math.PI * 90}
              animate={{ strokeDashoffset: Math.PI * 90 * (1 - progress) }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </svg>
          <span className="text-5xl font-extrabold tabular-nums">
            {mm}:{ss}
          </span>
        </div>
        <p className="text-muted text-[14px] px-10 text-center">
          Просто будь здесь. Желание — это волна, она уже спадает.
        </p>
        <button
          onClick={() => {
            setTotal(null);
            setLeft(0);
          }}
          className="text-muted font-semibold text-[14px]"
        >
          Остановить
        </button>
      </div>
    </Page>
  );
}
