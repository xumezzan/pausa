import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

interface Props {
  title: string;
  back?: boolean;
}

/** Заголовок под-экрана с кнопкой «назад». */
export function ScreenHeader({ title, back = true }: Props) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-3 pt-5 pb-3">
      {back && (
        <motion.button
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-card flex items-center justify-center text-ink shrink-0"
          style={{ boxShadow: "var(--shadow-soft)" }}
          aria-label="Назад"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </motion.button>
      )}
      <h1 className="font-display text-2xl font-semibold">{title}</h1>
    </div>
  );
}
