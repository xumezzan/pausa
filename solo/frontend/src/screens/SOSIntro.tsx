import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { BigActionButton } from "../components/BigActionButton";
import { SOS } from "../content/texts";
import { useAppStore } from "../store/store";

/** Вкладка SOS: спокойный вход в сценарий паузы. */
export function SOSIntro() {
  const navigate = useNavigate();
  const minutes = useAppStore((s) => s.settings.sosDuration);

  return (
    <Page>
      <div className="min-h-dvh flex flex-col justify-center gap-8 -mt-10 text-center">
        <div className="text-5xl">🌊</div>
        <p className="text-[17px] leading-relaxed font-medium whitespace-pre-line px-2">
          {SOS.intro.replace("{m}", String(minutes))}
        </p>
        <BigActionButton
          label={SOS.start.replace("{m}", String(minutes))}
          variant="primary"
          onClick={() => navigate("/sos/run")}
        />
      </div>
    </Page>
  );
}
