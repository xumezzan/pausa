import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { CoupleStatusPanel } from "../components/CoupleStatusPanel";
import { BigActionButton } from "../components/BigActionButton";
import { PHRASES_OF_DAY } from "../content/texts";
import { getTgUser } from "../lib/telegram";

/** Главная вкладка «Сегодня». */
export function Today() {
  const navigate = useNavigate();
  const user = getTgUser();
  // Фраза дня — стабильная в течение суток.
  const phrase = PHRASES_OF_DAY[new Date().getDate() % PHRASES_OF_DAY.length];

  return (
    <Page>
      <header className="pt-6 pb-5">
        <h1 className="text-2xl font-extrabold">Как ты сейчас, {user.first_name}?</h1>
        <p className="text-muted text-[14px] mt-1">{phrase}</p>
      </header>

      <CoupleStatusPanel />

      <div className="flex flex-col gap-3 mt-6">
        <BigActionButton
          label="Нас обоих тянет"
          sub="Проверим состояние вместе"
          emoji="🔥"
          variant="primary"
          onClick={() => navigate("/both")}
        />
        <BigActionButton
          label="Меня накрыло"
          sub="5 минут, чтобы пройти волну"
          emoji="🌊"
          onClick={() => navigate("/sos")}
        />
        <div className="grid grid-cols-2 gap-3">
          <SmallAction emoji="🤗" label="Хочу близости, но спокойно" onClick={() => navigate("/calm")} />
          <SmallAction emoji="✋" label="Мне нужна пауза" onClick={() => navigate("/pause")} />
          <SmallAction emoji="💌" label="Хочу поддержки" onClick={() => navigate("/support")} />
          <SmallAction emoji="📜" label="Наши правила" onClick={() => navigate("/boundaries")} />
          <SmallAction emoji="🎯" label="Отвлеки меня" onClick={() => navigate("/distract")} />
          <SmallAction emoji="📈" label="Прогресс" onClick={() => navigate("/progress")} />
        </div>
      </div>
    </Page>
  );
}

function SmallAction({
  emoji,
  label,
  onClick,
}: {
  emoji: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-card rounded-3xl p-4 shadow-soft text-left active:bg-accent-soft transition-colors"
    >
      <div className="text-2xl">{emoji}</div>
      <div className="text-[13px] font-semibold leading-snug mt-2">{label}</div>
    </button>
  );
}
