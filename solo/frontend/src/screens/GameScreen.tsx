import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { TapColor } from "../games/TapColor";
import { MemoryFlash } from "../games/MemoryFlash";
import { FindOdd } from "../games/FindOdd";
import { QuickMath } from "../games/QuickMath";
import { CalmTap } from "../games/CalmTap";
import { GAMES } from "../content/texts";
import { useAppStore } from "../store/store";
import { api } from "../lib/api";

const COMPONENTS: Record<string, React.ComponentType<{ onDone: () => void }>> = {
  "tap-color": TapColor,
  memory: MemoryFlash,
  "find-odd": FindOdd,
  math: QuickMath,
  "calm-tap": CalmTap,
};

/** Обёртка-роут для мини-игры: учёт времени + возврат в «Игры». */
export function GameScreen() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const recordMinutes = useAppStore((s) => s.recordMinutes);

  const sessionId = useRef<number | null>(null);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    startedAt.current = Date.now();
    void api.distractionStart("game").then((r) => (sessionId.current = r?.id ?? null));
  }, [id]);

  const meta = GAMES.find((g) => g.id === id);
  const Game = COMPONENTS[id];

  if (!Game || !meta) {
    navigate("/games", { replace: true });
    return null;
  }

  function done() {
    const seconds = Math.round((Date.now() - startedAt.current) / 1000);
    recordMinutes(Math.max(1, Math.round(seconds / 60)));
    if (sessionId.current) void api.distractionComplete(sessionId.current, seconds);
    navigate("/games");
  }

  return (
    <Page>
      <ScreenHeader title={meta.title} />
      <div className="mt-2">
        <Game onDone={done} />
      </div>
    </Page>
  );
}
