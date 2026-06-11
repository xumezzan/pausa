import { useNavigate } from "react-router-dom";
import { useAppStore } from "../store/store";
import { StatusCard } from "./StatusCard";
import { getRisk, RISK_META } from "../lib/combinations";

/** Панель пары: мой статус, статус партнёра и общий уровень риска автопилота. */
export function CoupleStatusPanel() {
  const navigate = useNavigate();
  const myStatus = useAppStore((s) => s.myStatus);
  const partner = useAppStore((s) => s.partner);

  const risk = getRisk(myStatus?.type ?? null, partner.status);
  const riskMeta = RISK_META[risk];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <StatusCard title="Ты" status={myStatus?.type ?? null} onClick={() => navigate("/status")} />
        {partner.connected ? (
          <StatusCard title={partner.name ?? "Партнёр"} status={partner.status} />
        ) : (
          <button
            onClick={() => navigate("/invite")}
            className="flex-1 bg-card rounded-3xl p-4 shadow-soft text-left min-w-0"
          >
            <div className="text-[13px] text-muted font-medium">Партнёр</div>
            <div className="mt-2 text-[14px] font-semibold text-accent">Пригласить →</div>
          </button>
        )}
      </div>
      <div
        className="rounded-2xl px-4 py-2.5 text-[13px] font-semibold w-fit"
        style={{ background: riskMeta.soft, color: riskMeta.color }}
      >
        {riskMeta.label}
      </div>
    </div>
  );
}
