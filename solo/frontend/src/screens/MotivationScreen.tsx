import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { BigActionButton } from "../components/BigActionButton";
import { GOAL_MODE, motivationTexts, randomPraise } from "../content/texts";
import { useAppStore } from "../store/store";
import { haptic } from "../lib/telegram";

/** Мотивация + режим «Вернись к цели». */
export function MotivationScreen() {
  const navigate = useNavigate();
  const notify = useAppStore((s) => s.notify);
  const gender = useAppStore((s) => s.profile.gender);
  const texts = motivationTexts(gender);
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * texts.length));

  return (
    <Page>
      <ScreenHeader title="Мотивация" />

      <motion.div
        key={idx}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-3xl p-7 shadow-soft text-center mt-2"
      >
        <div className="text-3xl mb-4">⚡</div>
        <p className="text-[18px] leading-relaxed font-semibold">{texts[idx]}</p>
      </motion.div>

      <div className="mt-4">
        <BigActionButton
          label="Ещё фраза"
          emoji="🔄"
          onClick={() => setIdx((i) => (i + 1) % texts.length)}
        />
      </div>

      <div className="bg-accent-soft rounded-3xl p-5 mt-7">
        <p className="font-bold text-[15px]">{GOAL_MODE.title}</p>
        <p className="text-[14px] text-ink/70 mt-1">{GOAL_MODE.text}</p>
      </div>
      <div className="flex flex-col gap-2.5 mt-3">
        {GOAL_MODE.actions.map((a) => (
          <button
            key={a.label}
            onClick={() => {
              haptic("light");
              notify(randomPraise(gender));
              navigate("/", { replace: true });
            }}
            className="bg-card rounded-2xl px-5 py-3.5 text-[14px] font-semibold text-left shadow-soft flex items-center gap-3 active:bg-accent-soft transition-colors"
          >
            <span className="text-xl">{a.emoji}</span>
            {a.label}
          </button>
        ))}
      </div>
    </Page>
  );
}
