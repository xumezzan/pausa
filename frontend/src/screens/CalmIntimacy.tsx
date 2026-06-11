import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { CALM_INTIMACY } from "../content/texts";
import { useAppStore } from "../store/store";
import { api } from "../lib/api";
import { haptic } from "../lib/telegram";

/** «Хочу близости, но спокойно»: форматы тепла без давления. */
export function CalmIntimacy() {
  const navigate = useNavigate();
  const notify = useAppStore((s) => s.notify);
  const setStatus = useAppStore((s) => s.setStatus);

  function pick(label: string) {
    haptic("light");
    setStatus("blue");
    void api.sendSupport("tenderness", `Предлагаю: ${label.toLowerCase()} 🤍`);
    notify(`Партнёр получит мягкое предложение: «${label}». Без ожиданий.`);
    navigate("/", { replace: true });
  }

  return (
    <Page>
      <ScreenHeader title="Близость, но спокойно" />
      <div className="bg-accent-soft rounded-3xl p-5 mb-5">
        <p className="font-bold text-[15px]">{CALM_INTIMACY.title}</p>
        <p className="text-[14px] text-ink/70 mt-1 leading-relaxed">{CALM_INTIMACY.text}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {CALM_INTIMACY.formats.map((f) => (
          <button
            key={f.label}
            onClick={() => pick(f.label)}
            className="bg-card rounded-3xl p-4 shadow-soft text-left active:bg-accent-soft transition-colors"
          >
            <div className="text-2xl">{f.emoji}</div>
            <div className="text-[14px] font-semibold mt-2">{f.label}</div>
          </button>
        ))}
      </div>
    </Page>
  );
}
