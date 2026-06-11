import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { BigActionButton } from "../components/BigActionButton";

/** Вкладка Pausa — центр паузы и спокойствия. */
export function PausaHub() {
  const navigate = useNavigate();

  return (
    <Page>
      <header className="pt-6 pb-5">
        <h1 className="text-2xl font-extrabold">Pausa</h1>
        <p className="text-muted text-[14px] mt-1">
          Желание — это волна. Здесь вы её проходите спокойно.
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <BigActionButton
          label="Общая пауза на 5 минут"
          sub="Дыхание → честный вопрос → спокойный выбор"
          emoji="🌊"
          variant="primary"
          onClick={() => navigate("/sos")}
        />
        <BigActionButton
          label="Нас обоих тянет"
          sub="Сверим состояние и выберем вместе"
          emoji="🔥"
          onClick={() => navigate("/both")}
        />
        <BigActionButton
          label="Мне нужна пауза"
          sub="Партнёр получит мягкое сообщение"
          emoji="✋"
          onClick={() => navigate("/pause")}
        />
        <BigActionButton
          label="Отвлеки меня"
          sub="Быстрое переключение на 1–10 минут"
          emoji="🎯"
          onClick={() => navigate("/distract")}
        />
      </div>

      <div className="bg-accent-soft rounded-3xl p-5 mt-6">
        <p className="text-[14px] leading-relaxed text-ink/80">
          Пауза — это не холодность. Пауза — это забота о доверии.
        </p>
      </div>
    </Page>
  );
}
