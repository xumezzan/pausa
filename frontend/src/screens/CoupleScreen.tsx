import { useNavigate } from "react-router-dom";
import { Page } from "../components/Page";
import { CoupleStatusPanel } from "../components/CoupleStatusPanel";
import { PartnerInviteCard } from "../components/PartnerInviteCard";
import { BigActionButton } from "../components/BigActionButton";
import { useAppStore } from "../store/store";

/** Вкладка «Пара»: связь с партнёром, статусы, общие инструменты. */
export function CoupleScreen() {
  const navigate = useNavigate();
  const partner = useAppStore((s) => s.partner);

  return (
    <Page>
      <header className="pt-6 pb-5">
        <h1 className="text-2xl font-extrabold">Пара</h1>
        <p className="text-muted text-[14px] mt-1">
          {partner.connected
            ? `Вы вместе с ${partner.name ?? "партнёром"}. Видны только безопасные статусы.`
            : "Pausa работает лучше вдвоём."}
        </p>
      </header>

      {partner.connected ? (
        <div className="flex flex-col gap-3">
          <CoupleStatusPanel />
          <div className="mt-3 flex flex-col gap-3">
            <BigActionButton
              label="Обновить мой статус"
              emoji="🔄"
              onClick={() => navigate("/status")}
            />
            <BigActionButton
              label="Отправить поддержку"
              emoji="💌"
              onClick={() => navigate("/support")}
            />
            <BigActionButton
              label="Наши правила"
              emoji="📜"
              onClick={() => navigate("/boundaries")}
            />
          </div>
        </div>
      ) : (
        <PartnerInviteCard />
      )}
    </Page>
  );
}
