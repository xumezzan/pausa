import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { SupportMessageCard } from "../components/SupportMessageCard";
import { PAUSE_MESSAGES } from "../content/texts";
import { useAppStore } from "../store/store";
import { api } from "../lib/api";

/** «Мне нужна пауза»: выбираешь мягкое сообщение — партнёр получает его в Telegram. */
export function NeedPause() {
  const navigate = useNavigate();
  const notify = useAppStore((s) => s.notify);
  const recordPause = useAppStore((s) => s.recordPause);
  const setStatus = useAppStore((s) => s.setStatus);

  function send(text: string) {
    setStatus("red"); // пауза автоматически обновляет безопасный статус
    recordPause();
    void api.sendSupport("pause", text);
    notify("Партнёр получит твоё сообщение мягко. Пауза — это забота. 🤍");
    navigate("/", { replace: true });
  }

  return (
    <Page>
      <ScreenHeader title="Мне нужна пауза" />
      <p className="text-muted text-[14px] mb-5 leading-relaxed">
        Выбери сообщение — мы отправим его партнёру без давления. Твой статус станет 🔴 «пауза».
      </p>
      <div className="flex flex-col gap-3">
        {PAUSE_MESSAGES.map((text) => (
          <SupportMessageCard key={text} text={text} onSend={() => send(text)} />
        ))}
      </div>
    </Page>
  );
}
