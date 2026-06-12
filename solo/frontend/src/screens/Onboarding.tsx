import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BigActionButton } from "../components/BigActionButton";
import { HOME, ONBOARDING } from "../content/texts";
import { useAppStore } from "../store/store";
import { getTgUser, haptic } from "../lib/telegram";
import type { Gender } from "../lib/types";
import logoSrc from "../assets/logo.png";

/**
 * Онбординг: что такое Pausa → имя и пол.
 * Пол нужен, чтобы приложение обращалось правильно: «прошёл/прошла паузу».
 */
export function Onboarding() {
  const setProfile = useAppStore((s) => s.setProfile);
  const [step, setStep] = useState<0 | 1>(0);
  const [name, setName] = useState(() => getTgUser().first_name || "");
  const [gender, setGender] = useState<Gender | null>(null);

  function finish() {
    if (!name.trim() || !gender) return;
    haptic("medium");
    setProfile({ name: name.trim(), gender, onboarded: true });
  }

  return (
    <div className="max-w-md mx-auto px-6 min-h-dvh flex flex-col justify-center py-10">
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex flex-col gap-8"
          >
            <div className="text-center">
              <motion.img
                src={logoSrc}
                alt="Pausa"
                className="w-44 mx-auto mb-3"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              />
              <p className="text-ink-soft text-[15px]">{HOME.subtitle}</p>
            </div>

            <div className="flex flex-col gap-3">
              {ONBOARDING.points.map((p, i) => (
                <motion.div
                  key={p.text}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-card rounded-3xl px-5 py-4 flex items-center gap-4"
                  style={{ boxShadow: "var(--shadow-soft)" }}
                >
                  <span className="text-2xl">{p.emoji}</span>
                  <span className="text-[14px] leading-snug">{p.text}</span>
                </motion.div>
              ))}
            </div>

            <BigActionButton
              label={ONBOARDING.next}
              emoji="🌿"
              variant="primary"
              onClick={() => setStep(1)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex flex-col gap-7"
          >
            <div className="text-center">
              <div className="text-4xl mb-3">👋</div>
              <h1 className="font-display text-[26px] font-semibold">
                {ONBOARDING.profileTitle}
              </h1>
            </div>

            <div>
              <label className="text-[13px] font-semibold text-muted block mb-2 px-1">
                {ONBOARDING.nameLabel}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 30))}
                placeholder="Твоё имя"
                className="w-full bg-card rounded-2xl px-5 py-4 text-[16px] font-semibold shadow-soft outline-none placeholder:text-muted/50 placeholder:font-normal"
              />
            </div>

            <div>
              <label className="text-[13px] font-semibold text-muted block mb-2 px-1">
                {ONBOARDING.genderLabel}
              </label>
              <div className="flex gap-3">
                {(
                  [
                    { key: "m", emoji: "👨", label: "Мужской" },
                    { key: "f", emoji: "👩", label: "Женский" },
                  ] as const
                ).map((opt) => (
                  <motion.button
                    key={opt.key}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                    onClick={() => {
                      haptic("light");
                      setGender(opt.key);
                    }}
                    className={`flex-1 rounded-3xl py-5 text-center transition-colors ${
                      gender === opt.key ? "bg-accent text-white" : "bg-card text-ink"
                    }`}
                    style={{
                      boxShadow:
                        gender === opt.key ? "var(--shadow-accent)" : "var(--shadow-soft)",
                    }}
                  >
                    <span className="text-3xl block mb-1">{opt.emoji}</span>
                    <span className="font-semibold text-[15px]">{opt.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            <div
              className={
                !name.trim() || !gender ? "opacity-40 pointer-events-none" : undefined
              }
            >
              <BigActionButton
                label={ONBOARDING.start}
                emoji="🌊"
                variant="primary"
                onClick={finish}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
