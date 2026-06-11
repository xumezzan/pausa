import { Page } from "../components/Page";
import { DISTRACTION_META, word } from "../content/texts";
import { useAppStore } from "../store/store";
import type { DistractionType } from "../lib/types";

function topKey(record: Record<string, number>): string | null {
  const entries = Object.entries(record);
  if (entries.length === 0) return null;
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}

/** Вкладка «Прогресс»: наблюдения без оценок и стыда. */
export function ProgressScreen() {
  const progress = useAppStore((s) => s.progress);
  const gender = useAppStore((s) => s.profile.gender);
  const hideProgress = useAppStore((s) => s.settings.hideProgress);

  if (hideProgress) {
    return (
      <Page>
        <Header />
        <div className="bg-card rounded-3xl p-6 shadow-soft text-center mt-2">
          <div className="text-3xl mb-3">🙈</div>
          <p className="text-muted text-[14px] leading-relaxed">
            Прогресс скрыт. Включить обратно можно в настройках.
          </p>
        </div>
      </Page>
    );
  }

  const topTrigger = topKey(progress.triggers);
  const bestKey = topKey(progress.distractions) as DistractionType | null;
  const best = bestKey ? DISTRACTION_META[bestKey]?.label?.toLowerCase() : null;

  const chose = word(gender, "выбрал", "выбрала");
  const cards = [
    { value: progress.pauses, label: `раз ${chose} паузу`, emoji: "🌊" },
    { value: progress.eased + progress.bit, label: "раз волна стала тише", emoji: "📉" },
    { value: progress.streakDays, label: "дней серия", emoji: "🔥" },
    {
      value: progress.totalMinutes,
      label: `минут ${word(gender, "продержался", "продержалась")}`,
      emoji: "⏱️",
    },
  ];

  return (
    <Page>
      <Header />
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="bg-card rounded-3xl p-4 shadow-soft">
            <div className="text-2xl">{c.emoji}</div>
            <div className="text-3xl font-extrabold mt-1">{c.value}</div>
            <div className="text-[13px] text-muted leading-tight mt-0.5">{c.label}</div>
          </div>
        ))}
      </div>

      {progress.pauses > 0 ? (
        <div className="bg-card rounded-3xl p-5 shadow-soft mt-4 flex flex-col gap-2.5">
          <div className="font-bold text-[15px]">Наблюдения</div>
          <p className="text-[14px] text-muted leading-relaxed">
            За это время ты {progress.pauses} {plural(progress.pauses, "раз", "раза", "раз")}{" "}
            {chose} паузу.{" "}
            {progress.eased + progress.bit > 0 &&
              `${progress.eased + progress.bit} ${plural(
                progress.eased + progress.bit,
                "раз желание стало слабее",
                "раза желание стало слабее",
                "раз желание стало слабее",
              )}. `}
            {topTrigger && (
              <>
                Чаще всего под желанием: <b className="text-ink">{topTrigger}</b>.{" "}
              </>
            )}
            {best && (
              <>
                Лучше всего помогает: <b className="text-ink">{best}</b>.
              </>
            )}
          </p>
        </div>
      ) : (
        <p className="text-[14px] text-muted text-center leading-relaxed px-6 mt-6">
          Здесь появится твоя статистика. Каждая пауза — это выбор, а не запрет.
        </p>
      )}
    </Page>
  );
}

function Header() {
  return (
    <header className="pt-6 pb-5">
      <h1 className="text-2xl font-extrabold">Прогресс</h1>
      <p className="text-muted text-[14px] mt-1">Не оценки — наблюдения.</p>
    </header>
  );
}

function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
