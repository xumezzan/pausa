import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BigActionButton } from "../components/BigActionButton";
import { BreathingTimer } from "../components/BreathingTimer";
import { TapColor } from "../games/TapColor";
import { MemoryFlash } from "../games/MemoryFlash";
import { FindOdd } from "../games/FindOdd";
import { QuickMath } from "../games/QuickMath";
import {
  COMPLETION,
  DISTRACTION_META,
  SOS,
  TRIGGERS,
  completionResponses,
  completionTitle,
  randomMotivation,
  randomPhysicalTask,
} from "../content/texts";
import { useAppStore } from "../store/store";
import { api } from "../lib/api";
import { haptic } from "../lib/telegram";
import type { DistractionType, UrgeResult } from "../lib/types";

type Step = "intensity" | "trigger" | "pick" | "run" | "delay" | "done" | "after";

const TYPES: DistractionType[] = ["breathing", "body", "game", "motivation"];
const GAME_POOL = [TapColor, QuickMath, FindOdd, MemoryFlash];

const randomType = () => TYPES[Math.floor(Math.random() * TYPES.length)];

/** Сколько секунд «дать волне спасть» после быстрых отвлечений (urge surfing). */
const DELAY_SECONDS = 60;

/**
 * Сценарий «Меня накрыло» — цикл Delay → Distract → Decide:
 * сила → причина → отвлечение → минута тишины → «Ты прошёл паузу» → спокойное решение.
 * Дыхание и игры занимают время сами; после быстрых действий (тело, мотивация)
 * добавляется шаг delay, чтобы пик волны успел спасть.
 */
export function SOSRun() {
  const navigate = useNavigate();
  const settings = useAppStore((s) => s.settings);
  const gender = useAppStore((s) => s.profile.gender);
  const recordUrge = useAppStore((s) => s.recordUrge);
  const notify = useAppStore((s) => s.notify);

  const [step, setStep] = useState<Step>("intensity");
  const [intensity, setIntensity] = useState<number | null>(null);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [distraction, setDistraction] = useState<DistractionType>("breathing");
  const [result, setResult] = useState<UrgeResult | null>(null);
  const [round, setRound] = useState(0); // для повторных кругов
  const [delayLeft, setDelayLeft] = useState(DELAY_SECONDS);

  const urgeId = useRef<number | null>(null);
  const startedAt = useRef(Date.now());

  // Шаг delay: минута, чтобы пик волны спал. Можно проверить состояние раньше.
  useEffect(() => {
    if (step !== "delay") return;
    setDelayLeft(DELAY_SECONDS);
    const t = setInterval(() => {
      setDelayLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          setStep("done");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, round]);

  // Случайная игра / задание выбираются один раз на раунд.
  const Game = useMemo(
    () => GAME_POOL[Math.floor(Math.random() * GAME_POOL.length)],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, distraction],
  );
  const physicalTask = useMemo(randomPhysicalTask, [round, distraction]);
  const motivation = useMemo(
    () => randomMotivation(gender),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, distraction, gender],
  );

  function startRun(type: DistractionType) {
    haptic("medium");
    setDistraction(type);
    startedAt.current = Date.now();
    setStep("run");
  }

  function elapsedMinutes(): number {
    return Math.max(1, Math.round((Date.now() - startedAt.current) / 60_000));
  }

  function answer(r: UrgeResult) {
    haptic("light");
    setResult(r);
    recordUrge({
      intensity: intensity ?? 5,
      trigger: triggers.length ? triggers.join(", ") : "не знаю",
      distraction,
      result: r,
      minutes: elapsedMinutes(),
    });
    if (urgeId.current) {
      void api.urgeComplete(urgeId.current, r, distraction);
    }
    setStep("after");
  }

  function handleNext(action: string) {
    switch (action) {
      case "again":
        setRound((n) => n + 1);
        setTriggers([]);
        startRun(randomType());
        break;
      case "game":
      case "body":
      case "breathing":
        setRound((n) => n + 1);
        startRun(action as DistractionType);
        break;
      default:
        notify("Пауза засчитана. Управление у тебя. 🌿");
        navigate("/", { replace: true });
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 min-h-dvh flex flex-col py-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={step + round}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="flex-1 flex flex-col"
        >
          {step === "intensity" && (
            <div className="flex-1 flex flex-col justify-center gap-6">
              <h2 className="font-display text-[22px] font-semibold text-center">{SOS.intensityTitle}</h2>
              <div className="grid grid-cols-5 gap-2.5">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      haptic("light");
                      setIntensity(n);
                      setStep("trigger");
                    }}
                    className="aspect-square rounded-2xl font-bold text-lg shadow-soft transition-colors"
                    style={{
                      background:
                        n <= 3
                          ? "var(--color-success-soft)"
                          : n <= 7
                            ? "var(--color-warn-soft)"
                            : "var(--color-impulse-soft)",
                      color:
                        n <= 3
                          ? "var(--color-success)"
                          : n <= 7
                            ? "var(--color-warn)"
                            : "var(--color-impulse)",
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="text-muted text-[13px] text-center px-6">
                Заметить волну — уже половина контроля. Не спорь с ней, просто оцени честно.
                Это видишь только ты.
              </p>
            </div>
          )}

          {step === "trigger" && (
            <div className="flex-1 flex flex-col justify-center gap-6">
              <h2 className="font-display text-[22px] font-semibold text-center">{SOS.triggerTitle}</h2>
              <div className="flex flex-wrap gap-2.5 justify-center">
                {TRIGGERS.map((t) => {
                  const selected = triggers.includes(t);
                  return (
                    <button
                      key={t}
                      onClick={() => {
                        haptic("light");
                        setTriggers((prev) =>
                          prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
                        );
                      }}
                      className="rounded-2xl px-4 py-2.5 text-[14px] font-semibold shadow-soft transition-colors"
                      style={{
                        background: selected ? "var(--color-accent)" : "var(--color-card)",
                        color: selected ? "#fff" : "inherit",
                      }}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
              <BigActionButton
                label="Дальше"
                emoji="→"
                variant="primary"
                onClick={() => {
                  const chosen = triggers.length ? triggers.join(", ") : "не знаю";
                  void api
                    .urgeStart(intensity ?? 5, chosen)
                    .then((r) => (urgeId.current = r?.id ?? null));
                  setStep("pick");
                }}
              />
            </div>
          )}

          {step === "pick" && (
            <div className="flex-1 flex flex-col justify-center gap-5">
              <h2 className="font-display text-[22px] font-semibold text-center">{SOS.distractionTitle}</h2>
              <BigActionButton
                label={SOS.random}
                sub="Случайное отвлечение"
                emoji="🎲"
                variant="primary"
                onClick={() =>
                  startRun(
                    settings.favoriteDistraction === "random"
                      ? randomType()
                      : settings.favoriteDistraction,
                  )
                }
              />
              <div className="grid grid-cols-2 gap-3">
                {TYPES.map((type) => {
                  const meta = DISTRACTION_META[type];
                  return (
                    <button
                      key={type}
                      onClick={() => startRun(type)}
                      className="bg-card rounded-3xl p-4 shadow-soft text-left active:bg-accent-soft transition-colors"
                    >
                      <div className="text-2xl">{meta.emoji}</div>
                      <div className="text-[14px] font-semibold mt-2">{meta.label}</div>
                      <div className="text-[12px] text-muted mt-0.5">{meta.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === "run" && (
            <div className="flex-1 flex flex-col justify-center gap-4">
              {distraction === "breathing" && (
                <div className="text-center">
                  <p className="text-muted text-[14px] mb-2">
                    Вдох 4 секунды. Пауза 2 секунды. Выдох 6 секунд. Повтори 5 раз.
                  </p>
                  <BreathingTimer cycles={5} onDone={() => setStep("done")} />
                </div>
              )}

              {distraction === "body" && (
                <div className="flex flex-col items-center gap-7 text-center">
                  <div className="text-5xl">{physicalTask.emoji}</div>
                  <div>
                    <h2 className="font-display text-[24px] font-semibold">{physicalTask.label}</h2>
                    <p className="text-muted text-[14px] mt-2 px-6">
                      Прямо сейчас. Тело переключает голову быстрее всего.
                    </p>
                  </div>
                  <BigActionButton
                    label="Сделал"
                    emoji="✅"
                    variant="primary"
                    onClick={() => setStep("delay")}
                  />
                </div>
              )}

              {distraction === "game" && <Game onDone={() => setStep("done")} />}

              {distraction === "motivation" && (
                <div className="flex flex-col items-center gap-7 text-center">
                  <div className="text-5xl">⚡</div>
                  <p className="text-[19px] leading-relaxed font-semibold px-2">
                    {motivation}
                  </p>
                  <BigActionButton
                    label="Я с этим"
                    emoji="🤝"
                    variant="primary"
                    onClick={() => setStep("delay")}
                  />
                </div>
              )}
            </div>
          )}

          {step === "delay" && (
            <div className="flex-1 flex flex-col items-center justify-center gap-7 text-center">
              <motion.div
                className="w-24 h-24 rounded-full"
                style={{ background: "var(--color-accent-soft)" }}
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              />
              <div>
                <h2 className="font-display text-[22px] font-semibold">Действие сделано.</h2>
                <p className="text-muted text-[14px] mt-2 px-8 leading-relaxed">
                  Теперь дай волне минуту, чтобы спасть. Ничего не решай — просто будь здесь.
                </p>
              </div>
              <div className="text-4xl font-extrabold tabular-nums">{delayLeft}</div>
              <button
                onClick={() => setStep("done")}
                className="text-muted font-semibold text-[14px]"
              >
                Проверить состояние сейчас
              </button>
            </div>
          )}

          {step === "done" && (
            <div className="flex-1 flex flex-col justify-center gap-7 text-center">
              <motion.div
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12 }}
                className="text-5xl"
              >
                🌿
              </motion.div>
              <h2 className="font-display text-[26px] font-semibold whitespace-pre-line">
                {completionTitle(gender)}
              </h2>
              <p className="text-muted text-[15px]">{COMPLETION.question}</p>
              <div className="flex flex-col gap-3">
                {COMPLETION.answers.map((a) => (
                  <BigActionButton
                    key={a.key}
                    label={a.label}
                    emoji={a.emoji}
                    onClick={() => answer(a.key)}
                  />
                ))}
              </div>
            </div>
          )}

          {step === "after" && result && (
            <div className="flex-1 flex flex-col justify-center gap-7">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-[1.75rem] p-7 text-center"
                style={{
                  background: "var(--color-accent-soft)",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                <div className="text-5xl mb-3">
                  {result === "easier" ? "💪" : result === "bit" ? "🙂" : "🌊"}
                </div>
                <p className="text-[17px] leading-relaxed font-medium text-ink">
                  {completionResponses(gender)[result]}
                </p>
              </motion.div>
              <p className="text-muted text-[13px] text-center -my-2">
                Теперь решай спокойно — не на пике.
              </p>
              <div className="flex flex-col gap-2.5">
                {COMPLETION.nextActions.map((a) => (
                  <BigActionButton
                    key={a.action}
                    label={a.label}
                    emoji={a.emoji}
                    variant={a.action === "exit" ? "primary" : "soft"}
                    onClick={() => handleNext(a.action)}
                  />
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
