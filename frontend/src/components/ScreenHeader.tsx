import { useNavigate } from "react-router-dom";

interface Props {
  title: string;
  back?: boolean;
}

/** Заголовок под-экрана с кнопкой «назад». */
export function ScreenHeader({ title, back = true }: Props) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-3 pt-4 pb-2">
      {back && (
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center text-ink"
          aria-label="Назад"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}
      <h1 className="text-xl font-bold">{title}</h1>
    </div>
  );
}
