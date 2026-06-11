import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { BigActionButton } from "../components/BigActionButton";
import { STATUS_META, STATUS_RESPONSE } from "../content/texts";
import { useAppStore } from "../store/store";
import type { StatusType } from "../lib/types";
import { haptic } from "../lib/telegram";

const ORDER: StatusType[] = ["green", "yellow", "blue", "red", "gray"];

/** Экран выбора безопасного статуса + мягкий отклик после выбора. */
export function StatusPicker() {
  const navigate = useNavigate();
  const setStatus = useAppStore((s) => s.setStatus);
  const [picked, setPicked] = useState<StatusType | null>(null);

  if (picked) {
    return (
      <Page>
        <div className="min-h-dvh flex flex-col justify-center gap-6 -mt-10">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-card rounded-3xl p-6 shadow-soft text-center"
          >
            <div className="text-4xl mb-3">{STATUS_META[picked].emoji}</div>
            <div className="font-bold text-lg">{STATUS_META[picked].label}</div>
            <p className="text-muted text-[15px] leading-relaxed mt-3">
              {STATUS_RESPONSE[picked]}
            </p>
          </motion.div>
          {picked === "yellow" ? (
            <BigActionButton
              label="Начать 5 минут Pausa"
              emoji="🌊"
              variant="primary"
              onClick={() => navigate("/sos", { replace: true })}
            />
          ) : null}
          <BigActionButton label="Готово" onClick={() => navigate("/", { replace: true })} />
        </div>
      </Page>
    );
  }

  return (
    <Page>
      <ScreenHeader title="Как ты сейчас?" />
      <p className="text-muted text-[14px] mb-5">
        Партнёр увидит только этот статус — без подробностей.
      </p>
      <div className="flex flex-col gap-3">
        {ORDER.map((type) => {
          const meta = STATUS_META[type];
          return (
            <button
              key={type}
              onClick={() => {
                haptic();
                setStatus(type);
                setPicked(type);
              }}
              className="bg-card rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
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
