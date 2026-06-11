import { INVITE_TEXT } from "../content/texts";
import { api, isMockMode } from "../lib/api";
import { shareInvite } from "../lib/telegram";
import { useAppStore } from "../store/store";
import { BigActionButton } from "./BigActionButton";

/** Карточка приглашения партнёра: создаёт пару и шарит ссылку в Telegram. */
export function PartnerInviteCard() {
  const notify = useAppStore((s) => s.notify);

  async function handleInvite() {
    if (isMockMode) {
      // В demo-режиме просто показываем, как выглядит шаринг.
      shareInvite("https://t.me/PausaCoupleBot?start=invite_DEMO123", INVITE_TEXT);
      return;
    }
    const data = await api.createInvite();
    if (data?.link) {
      shareInvite(data.link, INVITE_TEXT);
    } else {
      notify("Не получилось создать приглашение. Попробуй ещё раз.");
    }
  }

  return (
    <div className="bg-card rounded-3xl p-5 shadow-soft flex flex-col gap-4">
      <div className="text-3xl">💌</div>
      <p className="text-[15px] leading-relaxed text-ink">{INVITE_TEXT}</p>
      <BigActionButton
        label="Отправить приглашение"
        sub="Откроется выбор чата в Telegram"
        emoji="📨"
        variant="primary"
        onClick={handleInvite}
      />
      <p className="text-[12px] text-muted leading-relaxed">
        Партнёр увидит только безопасные статусы. Личные заметки остаются личными.
      </p>
    </div>
  );
}
