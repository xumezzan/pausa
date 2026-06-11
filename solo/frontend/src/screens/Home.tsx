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

/** Главный экран: личное приветствие + большая кнопка «Меня накрыло». */
export function Home() {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const phrase = useMemo(() => randomMotivation(profile.gender), [profile.gender]);

  return (
    <Page>
      <header className="pt-6 pb-6 text-center">
        <img src={iconSrc} alt="Pausa" className="w-12 h-12 mx-auto mb-3 rounded-2xl" />
        <h1 className="text-2xl font-extrabold tracking-tight">
          {greeting()}, {profile.name} 👋
        </h1>
        <p className="text-muted text-[15px] mt-1">{HOME.subtitle}</p>
      </header>

      {/* SOS-кнопка — главный элемент приложения */}
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => {
          haptic("medium");
          navigate("/sos/run");
        }}
        className="w-full rounded-[2rem] py-10 text-white shadow-soft"
        style={{ background: "var(--color-impulse)" }}
      >
        <span className="text-4xl block mb-2">🌊</span>
        <span className="text-2xl font-extrabold">Меня накрыло</span>
        <span className="block text-white/80 text-[14px] mt-1.5">
          Пройдём волну за несколько минут
        </span>
      </motion.button>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <QuickButton emoji="🎯" label="Отвлеки меня" onClick={() => navigate("/distract")} />
        <QuickButton emoji="🌬️" label="Дыхание" onClick={() => navigate("/breathing")} />
        <QuickButton emoji="🎮" label="Мини-игра" onClick={() => navigate("/games")} />
        <QuickButton emoji="🧠" label="Быстрое задание" onClick={() => navigate("/tasks")} />
        <QuickButton emoji="⚡" label="Мотивация" onClick={() => navigate("/motivation")} />
        <QuickButton emoji="📈" label="Прогресс" onClick={() => navigate("/progress")} />
      </div>

      <div className="bg-accent-soft rounded-3xl p-5 mt-5">
        <p className="text-[14px] leading-relaxed text-ink/80">{phrase}</p>
      </div>
    </Page>
  );
}

function QuickButton({
  emoji,
  label,
  onClick,
}: {
  emoji: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-card rounded-3xl p-4 shadow-soft text-left active:bg-accent-soft transition-colors"
    >
      <div className="text-2xl">{emoji}</div>
      <div className="text-[14px] font-semibold leading-snug mt-2">{label}</div>
    </button>
  );
}
