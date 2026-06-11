import type { StatusType } from "../lib/types";
import { STATUS_META } from "../content/texts";

interface Props {
  title: string; // «Ты» или имя партнёра
  status: StatusType | null;
  onClick?: () => void;
}

/** Карточка безопасного статуса — то, что видит партнёр. */
export function StatusCard({ title, status, onClick }: Props) {
  const meta = status ? STATUS_META[status] : null;

  return (
    <button
      onClick={onClick}
      className="flex-1 bg-card rounded-3xl p-4 shadow-soft text-left min-w-0"
    >
      <div className="text-[13px] text-muted font-medium">{title}</div>
      {meta ? (
        <div className="mt-2 flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ background: meta.color }}
          />
          <span className="text-[14px] font-semibold leading-tight">{meta.short}</span>
        </div>
      ) : (
        <div className="mt-2 text-[14px] text-muted">Статус не выбран</div>
      )}
    </button>
  );
}
