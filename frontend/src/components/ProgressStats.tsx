import { useAppStore } from "../store/store";

function topKey(record: Record<string, number>): string | null {
  const entries = Object.entries(record);
  if (entries.length === 0) return null;
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}

/** Недельная статистика — без стыда, только полезные наблюдения. */
export function ProgressStats() {
  const progress = useAppStore((s) => s.progress);

  const stats = [
    { value: progress.pausesChosen, label: "раз выбрали паузу", emoji: "🌊" },
    { value: progress.autopilotAvoided, label: "раз не на автопилоте", emoji: "🧭" },
    { value: progress.sosCompleted, label: "общих 5-минуток", emoji: "🤝" },
    { value: progress.boundariesRespected, label: "раз уважили границу", emoji: "🤍" },
  ];

  const trigger = topKey(progress.triggers);
  const helped = topKey(progress.helpedActions);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-card rounded-3xl p-4 shadow-soft">
            <div className="text-2xl">{s.emoji}</div>
            <div className="text-3xl font-extrabold mt-1">{s.value}</div>
            <div className="text-[13px] text-muted leading-tight mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {(trigger || helped) && (
        <div className="bg-card rounded-3xl p-5 shadow-soft flex flex-col gap-3">
          <div className="font-bold text-[15px]">Наблюдения недели</div>
          {trigger && (
            <p className="text-[14px] text-muted leading-relaxed">
              Чаще всего под желанием было: <span className="text-ink font-semibold">{trigger}</span>
            </p>
          )}
          {helped && (
            <p className="text-[14px] text-muted leading-relaxed">
              Лучше всего помогло: <span className="text-ink font-semibold">{helped}</span>
            </p>
          )}
        </div>
      )}

      {progress.pausesChosen === 0 && (
        <p className="text-[14px] text-muted text-center leading-relaxed px-4">
          Здесь появится ваша статистика. Каждая пауза — это выбор, а не запрет.
        </p>
      )}
    </div>
  );
}
