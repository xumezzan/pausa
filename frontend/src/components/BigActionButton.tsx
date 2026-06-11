import { motion } from "framer-motion";
import { haptic } from "../lib/telegram";

interface Props {
  label: string;
  sub?: string;
  emoji?: string;
  variant?: "primary" | "soft" | "outline";
  onClick?: () => void;
}

/** Большая мягкая кнопка — основной элемент действия в Pausa. */
export function BigActionButton({ label, sub, emoji, variant = "soft", onClick }: Props) {
  const base =
    "w-full rounded-3xl px-5 py-4 text-left flex items-center gap-4 transition-colors";
  const styles = {
    primary: "bg-accent text-white shadow-soft active:bg-accent-deep",
    soft: "bg-card text-ink shadow-soft active:bg-accent-soft",
    outline: "bg-transparent text-muted border border-line active:bg-card",
  }[variant];

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`${base} ${styles}`}
      onClick={() => {
        haptic();
        onClick?.();
      }}
    >
      {emoji && <span className="text-2xl shrink-0">{emoji}</span>}
      <span className="flex flex-col">
        <span className="font-semibold text-[16px] leading-snug">{label}</span>
        {sub && (
          <span
            className={`text-[13px] mt-0.5 ${variant === "primary" ? "text-white/80" : "text-muted"}`}
          >
            {sub}
          </span>
        )}
      </span>
    </motion.button>
  );
}
