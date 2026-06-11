import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { SupportMessageCard } from "../components/SupportMessageCard";
import { SUPPORT_REPLIES, SUPPORT_REQUESTS } from "../content/texts";
import { useAppStore } from "../store/store";
import { api } from "../lib/api";
import { haptic } from "../lib/telegram";

/** «Хочу поддержки»: безопасные сигналы партнёру + быстрые тёплые ответы. */
export function SupportScreen() {
  const navigate = useNavigate();
  const notify = useAppStore((s) => s.notify);

  function send(type: "request" | "reply", text: string) {
    void api.sendSupport(type, text);
    notify("Отправлено. Тёплые слова работают. 🤍");
    navigate("/", { replace: true });
  }

  return (
    <Page>
      <ScreenHeader title="Поддержка" />

      <h2 className="font-bold text-[15px] mt-2 mb-3">Попросить поддержку</h2>
      <div className="flex flex-col gap-3">
        {SUPPORT_REQUESTS.map((text) => (
          <SupportMessageCard key={text} text={text} onSend={() => send("request", text)} />
        ))}
      </div>

      <h2 className="font-bold text-[15px] mt-7 mb-3">Быстрые ответы партнёру</h2>
      <div className="flex flex-wrap gap-2.5">
        {SUPPORT_REPLIES.map((text) => (
          <button
            key={text}
            onClick={() => {
              haptic("light");
              send("reply", text);
            }}
            className="bg-card rounded-2xl px-4 py-3 text-[14px] font-semibold shadow-soft active:bg-accent-soft transition-colors"
          >
            {text}
          </button>
        ))}
      </div>
    </Page>
  );
}
