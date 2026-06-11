import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { GAMES } from "../content/texts";
import { haptic } from "../lib/telegram";

/** Вкладка «Игры»: 5 мини-игр для переключения внимания. */
export function GamesHub() {
  const navigate = useNavigate();

  return (
    <Page>
      <header className="pt-6 pb-5">
        <h1 className="text-2xl font-extrabold">Игры</h1>
        <p className="text-muted text-[14px] mt-1">
          Внимание не может быть в двух местах сразу. Займи его.
        </p>
      </header>
      <div className="flex flex-col gap-3">
        {GAMES.map((game) => (
          <button
            key={game.id}
            onClick={() => {
              haptic("light");
              navigate(`/games/${game.id}`);
            }}
            className="bg-card rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4 text-left active:bg-accent-soft transition-colors"
          >
            <span className="text-3xl shrink-0">{game.emoji}</span>
            <span className="flex flex-col">
              <span className="font-bold text-[16px]">{game.title}</span>
              <span className="text-[13px] text-muted mt-0.5">{game.sub}</span>
            </span>
          </button>
        ))}
      </div>
    </Page>
  );
}
