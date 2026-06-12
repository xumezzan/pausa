import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Page";
import { HOME, randomMotivation } from "../content/texts";
import { useAppStore } from "../store/store";
import { haptic } from "../lib/telegram";
import { useMemo } from "react";
import iconSrc from "../assets/icon.png";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Поздняя ночь";
  if (h < 12) return "Доброе утро";
  if (h < 18) return "Добрый день";
  return "Добрый вечер";
}

const QUICK = [
  { emoji: "🎯", label: "Отвлеки меня", to: "/distract" },
  { emoji: "🌬️", label: "Дыхание", to: "/breathing" },
  { emoji: "🎮", label: "Мини-игра", to: "/games" },
  { emoji: "🧠", label: "Быстрое задание", to: "/tasks" },
  { emoji: "⚡", label: "Мотивация", to: "/motivation" },
  { emoji: "📈", label: "Прогресс", to: "/progress" },
];

/** Главный экран: личное приветствие + большая кнопка «Меня накрыло». */
export function Home() {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const phrase = useMemo(() => randomMotivation(profile.gender), [profile.gender]);

  return (
    <Page>
      <header className="pt-7 pb-7 text-center">
        <img
          src={iconSrc}
          alt="Pausa"
          className="w-12 h-12 mx-auto mb-4 rounded-2xl"
          style={{ boxShadow: "var(--shadow-soft)" }}
        />
        <p className="text-muted text-[13px] mb-1">{greeting()},</p>
        <h1 className="font-display text-[28px] leading-tight font-semibold">
          {profile.name}
        </h1>
        <p className="text-ink-soft text-[15px] mt-2 px-4">{HOME.subtitle}</p>
      </header>

      {/* SOS-кнопка — главный элемент приложения */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        onClick={() => {
          haptic("medium");
          navigate("/sos/run");
        }}
        className="relative w-full overflow-hidden rounded-[2rem] py-11 text-white"
        style={{
          background:
            "linear-gradient(150deg, var(--color-impulse) 0%, var(--color-impulse-deep) 100%)",
          boxShadow: "var(--shadow-impulse)",
        }}
      >
        {/* мягкое свечение-волна за текстом */}
        <motion.span
          aria-hidden
          className="absolute -top-10 -right-8 w-44 h-44 rounded-full"
          style={{ background: "rgba(255,255,255,0.16)" }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.75, 0.5] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        />
        <span className="relative block">
          <span className="text-4xl block mb-2">🌊</span>
          <span className="font-display text-[26px] font-semibold">Меня накрыло</span>
          <span className="block text-white/85 text-[14px] mt-1.5">
            Пройдём волну за несколько минут
          </span>
        </span>
      </motion.button>

      <div className="grid grid-cols-2 gap-3 mt-4">
        {QUICK.map((q, i) => (
          <QuickButton key={q.to} {...q} index={i} onClick={() => navigate(q.to)} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl p-5 mt-5"
        style={{ background: "var(--color-accent-soft)" }}
      >
        <p className="text-[14px] leading-relaxed text-ink/80">{phrase}</p>
      </motion.div>
    </Page>
  );
}

function QuickButton({
  emoji,
  label,
  index,
  onClick,
}: {
  emoji: string;
  label: string;
  index: number;
  onClick: () => void;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.96 }}
      onClick={() => {
        haptic();
        onClick();
      }}
      className="bg-card rounded-3xl p-4 text-left active:bg-accent-soft transition-colors"
      style={{ boxShadow: "var(--shadow-soft)" }}
    >
      <div className="text-2xl">{emoji}</div>
      <div className="text-[14px] font-semibold leading-snug mt-2">{label}</div>
    </motion.button>
  );
}
