import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { BigActionButton } from "../components/BigActionButton";
import { STATUS_META } from "../content/texts";
import { getCombination } from "../lib/combinations";
import { useAppStore } from "../store/store";
import type { StatusType } from "../lib/types";
import { haptic } from "../lib/telegram";
import { api } from "../lib/api";

const ORDER: StatusType[] = ["green", "yellow", "blue", "red", "gray"];

type Step = "mine" | "waiting" | "result";

/**
 * Главный режим «Нас обоих тянет»:
 * 1) я подтверждаю своё состояние;
 * 2) партнёру уходит мягкий запрос (в demo — отвечает через пару секунд);
 * 3) показываем комбинацию статусов и спокойные варианты действий.
 */
export function BothDrawn() {
  const navigate = useNavigate();
  const partner = useAppStore((s) => s.partner);
  const setStatus = useAppStore((s) => s.setStatus);
  const notify = useAppStore((s) => s.notify);
  const openCheckin = useAppStore((s) => s.openCheckin);
  const recordPause = useAppStore((s) => s.recordPause);
  const recordBoundaryRespected = useAppStore((s) => s.recordBoundaryRespected);

  const [step, setStep] = useState<Step>("mine");
  const [mine, setMine] = useState<StatusType | null>(null);
  const [partnerStatus, setPartnerStatus] = useState<StatusType | null>(null);

  // Партнёр «подтверждает состояние»: в demo-режиме берём его текущий статус.
  useEffect(() => {
    if (step !== "waiting") return;
    const t = setTimeout(() => {
      setPartnerStatus(partner.status ?? "green");
      setStep("result");
      haptic("medium");
    }, 2000);
    return () => clearTimeout(t);
  }, [step, partner.status]);

  if (!partner.connected) {
    return (
      <Page>
        <ScreenHeader title="Нас обоих тянет" />
        <div className="bg-card rounded-3xl p-6 shadow-soft text-center mt-4">
          <div className="text-3xl mb-3">💌</div>
          <p className="text-[15px] leading-relaxed text-muted">
            Этот режим работает вдвоём. Сначала пригласи партнёра.
          </p>
        </div>
        <div className="mt-4">
          <BigActionButton
            label="Пригласить партнёра"
            emoji="💌"
            variant="primary"
            onClick={() => navigate("/invite")}
          />
        </div>
      </Page>
    );
  }

  if (step === "mine") {
    return (
      <Page>
        <ScreenHeader title="Нас обоих тянет" />
        <p className="text-muted text-[14px] mb-5">
          Сначала честно про себя. Партнёр получит мягкий запрос подтвердить своё состояние.
        </p>
        <div className="flex flex-col gap-3">
          {ORDER.map((type) => {
            const meta = STATUS_META[type];
            return (
              <button
                key={type}
                onClick={() => {
                  haptic();
                  setMine(type);
                  setStatus(type);
                  void api.startSos("both_drawn");
                  setStep("waiting");
                }}
                className="bg-card rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4 text-left"
              >
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                  style={{ background: meta.soft }}
                >
                  {meta.emoji}
                </span>
                <span className="font-semibold text-[15px] leading-snug">{meta.label}</span>
              </button>
            );
          })}
        </div>
      </Page>
    );
  }

  if (step === "waiting") {
    return (
      <Page>
        <div className="min-h-dvh flex flex-col items-center justify-center gap-6 -mt-10 text-center">
          <motion.div
            className="w-20 h-20 rounded-full"
            style={{ background: "var(--color-accent-soft)" }}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          />
          <div>
            <div className="font-bold text-lg">Ждём {partner.name ?? "партнёра"}…</div>
            <p className="text-muted text-[14px] mt-2 px-8 leading-relaxed">
              Мы отправили мягкий запрос подтвердить состояние. Без давления.
            </p>
          </div>
        </div>
      </Page>
    );
  }

  // step === "result"
  const combo = getCombination(mine ?? "green", partnerStatus ?? "green");

  function handleAction(action: { label: string; to?: string }) {
    if (action.to) {
      navigate(action.to, { replace: true });
      return;
    }
    switch (action.label) {
      case "Принять паузу":
        recordPause();
        recordBoundaryRespected();
        notify("Пауза принята. Это забота, а не отказ. 🤍");
        break;
      case "Завершить":
        openCheckin();
        break;
      case "Отложить на 30 минут":
      case "30 минут без автопилота":
      case "Вернуться позже":
        recordPause();
        notify("Хорошо. Вернётесь к этому спокойнее. ⏳");
        break;
      case "Напомнить проверить состояние":
        notify("Напомним проверить состояние через 30 минут. ⏰");
        break;
      default:
        notify("Хороший выбор. Спокойствие важнее скорости. 🤍");
    }
    navigate("/", { replace: true });
  }

  return (
    <Page>
      <ScreenHeader title="Ваше состояние" back={false} />
      <div className="flex gap-3 mt-2">
        <MiniStatus title="Ты" type={mine ?? "green"} />
        <MiniStatus title={partner.name ?? "Партнёр"} type={partnerStatus ?? "green"} />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-3xl p-6 shadow-soft mt-4"
      >
        <div className="font-bold text-lg">{combo.title}</div>
        <p className="text-muted text-[15px] leading-relaxed mt-2">{combo.text}</p>
      </motion.div>
      <div className="flex flex-col gap-3 mt-5">
        {combo.actions.map((a, i) => (
          <BigActionButton
            key={a.label}
            label={a.label}
            emoji={a.emoji}
            variant={i === 0 ? "primary" : "soft"}
            onClick={() => handleAction(a)}
          />
        ))}
      </div>
    </Page>
  );
}

function MiniStatus({ title, type }: { title: string; type: StatusType }) {
  const meta = STATUS_META[type];
  return (
    <div className="flex-1 bg-card rounded-3xl p-4 shadow-soft">
      <div className="text-[13px] text-muted font-medium">{title}</div>
      <div className="mt-2 flex items-center gap-2">
        <span className="w-3 h-3 rounded-full shrink-0" style={{ background: meta.color }} />
        <span className="text-[14px] font-semibold leading-tight">{meta.short}</span>
      </div>
    </div>
  );
}
