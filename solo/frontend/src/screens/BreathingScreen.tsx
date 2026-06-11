import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { BreathingTimer } from "../components/BreathingTimer";
import { BigActionButton } from "../components/BigActionButton";
import { useAppStore } from "../store/store";
import { randomPraise } from "../content/texts";

/** Отдельный экран дыхания: 4-2-6, пять кругов. */
export function BreathingScreen() {
  const navigate = useNavigate();
  const recordMinutes = useAppStore((s) => s.recordMinutes);
  const notify = useAppStore((s) => s.notify);
  const [done, setDone] = useState(false);

  return (
    <Page>
      <ScreenHeader title="Дыхание" />
      <p className="text-muted text-[14px] text-center mt-2">
        Вдох 4 секунды. Пауза 2 секунды. Выдох 6 секунд. Повтори 5 раз.
      </p>
      <BreathingTimer cycles={5} onDone={() => setDone(true)} />
      {done && (
        <BigActionButton
          label="Готово"
          variant="primary"
          onClick={() => {
            recordMinutes(1);
            notify(randomPraise());
            navigate(-1);
          }}
        />
      )}
    </Page>
  );
}
