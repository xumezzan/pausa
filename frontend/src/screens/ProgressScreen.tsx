import { Page } from "../components/Page";
import { ProgressStats } from "../components/ProgressStats";

/** Вкладка «Прогресс»: статистика недели без стыда. */
export function ProgressScreen() {
  return (
    <Page>
      <header className="pt-6 pb-5">
        <h1 className="text-2xl font-extrabold">Прогресс</h1>
        <p className="text-muted text-[14px] mt-1">
          Не оценки, а наблюдения. Каждая пауза — ваш общий выбор.
        </p>
      </header>
      <ProgressStats />
    </Page>
  );
}
