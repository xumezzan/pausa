import { useState } from "react";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { DISTRACT_CARDS } from "../content/texts";
import { useAppStore } from "../store/store";
import { haptic } from "../lib/telegram";

/** «Отвлеки меня»: карточки быстрого переключения. */
export function DistractScreen() {
  const notify = useAppStore((s) => s.notify);
  const [done, setDone] = useState<Set<string>>(new Set());

  function pick(label: string) {
    haptic("light");
    setDone((prev) => new Set(prev).add(label));
    notify("Отличный шаг. Импульс уже тише. 🤍");
  }

  return (
    <Page>
      <ScreenHeader title="Отвлеки меня" />
      <p className="text-muted text-[14px] mb-5 leading-relaxed">
        Волна спадает за 10–15 минут. Выбери одно действие и сделай его прямо сейчас.
      </p>
      <div className="flex flex-col gap-3">
        {DISTRACT_CARDS.map((card) => {
          const isDone = done.has(card.label);
          return (
            <button
              key={card.label}
              onClick={() => pick(card.label)}
              className={`rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4 text-left transition-colors ${
                isDone ? "bg-status-green-soft" : "bg-card"
              }`}
            >
              <span className="text-2xl shrink-0">{isDone ? "✅" : card.emoji}</span>
              <span className="flex flex-col">
                <span className="font-semibold text-[15px]">{card.label}</span>
                <span className="text-[13px] text-muted mt-0.5">{card.sub}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Page>
  );
}
