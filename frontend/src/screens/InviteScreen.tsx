import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { PartnerInviteCard } from "../components/PartnerInviteCard";
import { useAppStore } from "../store/store";
import { api, isMockMode } from "../lib/api";

/** Приглашение партнёра: отправить ссылку или ввести код из приглашения. */
export function InviteScreen() {
  const navigate = useNavigate();
  const connectPartner = useAppStore((s) => s.connectPartner);
  const notify = useAppStore((s) => s.notify);
  const [code, setCode] = useState("");

  async function join() {
    if (!code.trim()) return;
    if (isMockMode) {
      connectPartner("Партнёр");
      notify("Вы теперь пара в Pausa. 🤍");
      navigate("/", { replace: true });
      return;
    }
    const res = await api.joinCouple(code.trim());
    if (res) {
      connectPartner("Партнёр");
      notify("Вы теперь пара в Pausa. 🤍");
      navigate("/", { replace: true });
    } else {
      notify("Код не подошёл. Проверь и попробуй ещё раз.");
    }
  }

  return (
    <Page>
      <ScreenHeader title="Пригласить партнёра" />
      <div className="mt-2">
        <PartnerInviteCard />
      </div>

      <div className="mt-6">
        <h2 className="font-bold text-[15px] mb-3">У тебя есть код приглашения?</h2>
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Например, A7K2M9"
            className="flex-1 bg-card rounded-2xl px-4 py-3.5 text-[15px] shadow-soft outline-none placeholder:text-muted/60"
          />
          <button
            onClick={join}
            className="bg-accent text-white font-semibold rounded-2xl px-5 active:bg-accent-deep transition-colors"
          >
            Войти
          </button>
        </div>
      </div>
    </Page>
  );
}
