import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BreathingAnimation } from "../components/BreathingAnimation";
import { BigActionButton } from "../components/BigActionButton";
import { SOS_STEPS } from "../content/texts";
import { useAppStore } from "../store/store";
import { api } from "../lib/api";
import { haptic } from "../lib/telegram";

type Step = 0 | 1 | 2 | 3 | 4; // интро → дыхание → триггер → действие → похвала

/**
 * Общий SOS на 5 минут:
 * стоп-текст → дыхание 3 круга → «что под желанием?» → выбор действия → похвала.
 */
export function SOSFlow() {
  const navigate = useNavigate();
  const recordSosComplete = useAppStore((s) => s.recordSosComplete);
  const openCheckin = useAppStore((s) => s.openCheckin);

  const [step, setStep] = useState<Step>(0);
  const [trigger, setTrigger] = useState<string | null>(null);
  const [action, setAction] = useState<string | null>(null);
  const [breathDone, setBreathDone] = useState(false);
  const sosId = useRef<number | null>(null);
  const startedAt = useRef(Date.now());

  function next() {
    haptic("light");
    setStep((s) => Math.min(s + 1, 4) as Step);
  }

  function finish() {
    recordSosComplete(trigger ?? "не указано", action ?? "пауза");
    if (sosId.current) {
      void api.completeSos(sosId.current, action ?? "пауза", trigger);
    }
    openCheckin();
    navigate("/", { replace: true });
  }

  return (
    <div className="max-w-md mx-auto px-5 min-h-dvh flex flex-col py-8">
      {/* Точки прогресса */}
      <div className="flex justify-center gap-2 mb-8">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full transition-colors"
            style={{
              background: i <= step ? "var(--color-accent)" : "var(--color-line)",
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="flex-1 flex flex-col"
        >
          {step === 0 && (
            <div className="flex-1 flex flex-col justify-center gap-8 text-center">
              <div className="text-5xl">🌊</div>
              <p className="text-[17px] leading-relaxed font-medium px-2">{SOS_STEPS.intro}</p>
              <BigActionButton
                label="Начать 5 минут"
                variant="primary"
                onClick={() => {
                  startedAt.current = Date.now();
                  void api.startSos("sos").then((r) => {
                    if (r?.id) sosId.current = r.id;
                  });
                  next();
                }}
              />
              <button onClick={() => navigate(-1)} className="text-muted text-[14px] font-medium">
                Не сейчас
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="flex-1 flex flex-col justify-center gap-4 text-center">
              <p className="text-[15px] text-muted px-4">{SOS_STEPS.breathing}</p>
              <BreathingAnimation onDone={() => setBreathDone(true)} />
              {breathDone && (
                <BigActionButton label="Дальше" variant="primary" onClick={next} />
              )}
            </div>
          )}

          {step === 2 && (
            <div className="flex-1 flex flex-col justify-center gap-5">
              <h2 className="text-xl font-bold text-center">{SOS_STEPS.question}</h2>
              <div className="flex flex-wrap gap-2.5 justify-center">
                {SOS_STEPS.triggers.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      haptic("light");
                      setTrigger(t);
                    }}
                    className={`rounded-2xl px-4 py-2.5 text-[14px] font-semibold transition-colors ${
                      trigger === t
                        ? "bg-accent text-white"
                        : "bg-card text-ink shadow-soft"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {trigger && <BigActionButton label="Дальше" variant="primary" onClick={next} />}
            </div>
          )}

          {step === 3 && (
            <div className="flex-1 flex flex-col justify-center gap-5">
              <h2 className="text-xl font-bold text-center">{SOS_STEPS.actionTitle}</h2>
              <div className="flex flex-col gap-2.5">
                {SOS_STEPS.actions.map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      haptic("light");
                      setAction(a);
                      setStep(4);
                    }}
                    className="bg-card rounded-2xl px-5 py-3.5 text-[14px] font-semibold text-left shadow-soft active:bg-accent-soft transition-colors"
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="flex-1 flex flex-col justify-center gap-8 text-center">
              <motion.div
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12 }}
                className="text-5xl"
              >
                🤍
              </motion.div>
              <p className="text-[17px] leading-relaxed font-medium px-2">{SOS_STEPS.praise}</p>
              {action && (
                <p className="text-muted text-[14px]">
                  Ваш выбор: <span className="font-semibold text-ink">{action}</span>
                </p>
              )}
              <BigActionButton label="Завершить" variant="primary" onClick={finish} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
