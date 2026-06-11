import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { DISTRACT_SECTIONS, randomPraise } from "../content/texts";
import { useAppStore } from "../store/store";
import { haptic } from "../lib/telegram";

/** «Отвлеки меня»: 4 категории карточек быстрого переключения. */
export function DistractMe() {
  const navigate = useNavigate();
  const notify = useAppStore((s) => s.notify);
  const gender = useAppStore((s) => s.profile.gender);
  const [done, setDone] = useState<Set<string>>(new Set());

  function handle(card: { label: string; kind: string; to?: string }) {
    haptic("light");
    if (card.kind === "route" && card.to) {
      navigate(card.to);
      return;
    }
    setDone((prev) => new Set(prev).add(card.label));
    notify(randomPraise(gender));
  }

  return (
    <Page>
      <ScreenHeader title="Отвлеки меня" />
      <div className="flex flex-col gap-7 mt-1">
        {DISTRACT_SECTIONS.map((section) => (
          <section key={section.key}>
            <h2 className="font-bold text-[16px]">{section.title}</h2>
            <p className="text-muted text-[13px] mb-3">{section.sub}</p>
            <div className="grid grid-cols-2 gap-2.5">
              {section.cards.map((card) => {
                const isDone = done.has(card.label);
                return (
                  <button
                    key={card.label}
                    onClick={() => handle(card)}
                    className="rounded-3xl p-4 shadow-soft text-left transition-colors"
                    style={{
                      background: isDone ? "var(--color-success-soft)" : "var(--color-card)",
                    }}
                  >
                    <div className="text-2xl">{isDone ? "✅" : card.emoji}</div>
                    <div className="text-[14px] font-semibold mt-2 leading-snug">
                      {card.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}
