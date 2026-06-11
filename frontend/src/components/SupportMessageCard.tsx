interface Props {
  text: string;
  onSend: () => void;
}

/** Готовое сообщение поддержки: показываем текст + кнопку отправки. */
export function SupportMessageCard({ text, onSend }: Props) {
  return (
    <div className="bg-card rounded-3xl p-5 shadow-soft flex flex-col gap-3">
      <p className="text-[15px] leading-relaxed">{text}</p>
      <button
        onClick={onSend}
        className="self-end bg-accent-soft text-accent-deep font-semibold text-[14px] rounded-2xl px-5 py-2.5 active:bg-accent active:text-white transition-colors"
      >
        Отправить партнёру
      </button>
    </div>
  );
}
