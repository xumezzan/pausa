import { useState } from "react";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { BRAIN_TASKS, randomPraise } from "../content/texts";
import { useAppStore } from "../store/store";
import { haptic } from "../lib/telegram";

/** «Быстрое задание»: задачи для мозга на 1–10 минут. */
export function TasksScreen() {
  const notify = useAppStore((s) => s.notify);
  const gender = useAppStore((s) => s.profile.gender);
  const [done, setDone] = useState<Set<string>>(new Set());

  function complete(label: string) {
    haptic("light");
    setDone((prev) => new Set(prev).add(label));
    notify(randomPraise(gender));
  }

  return (
    <Page>
      <ScreenHeader title="Быстрое задание" />
      <p className="text-muted text-[14px] mb-5">
        Выбери одно. Мозг не может крутить мысль и решать задачу одновременно.
      </p>
      <div className="flex flex-col gap-3">
        {BRAIN_TASKS.map((task) => {
          const isDone = done.has(task.label);
          return (
            <button
              key={task.label}
              onClick={() => complete(task.label)}
              className="rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4 text-left transition-colors"
              style={{
                background: isDone ? "var(--color-success-soft)" : "var(--color-card)",
              }}
            >
              <span className="text-2xl shrink-0">{isDone ? "✅" : task.emoji}</span>
              <span className="flex flex-col">
                <span className="font-semibold text-[15px]">{task.label}</span>
                <span className="text-[13px] text-muted mt-0.5">{task.sub}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Page>
  );
}
