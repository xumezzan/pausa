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
    "w-full rounded-3xl px-5 py-4 text-left flex items-center gap-4 transition-[background,box-shadow] duration-200";
  const styles = {
    primary: "bg-accent text-white active:bg-accent-deep",
    soft: "bg-card text-ink active:bg-accent-soft",
    outline: "bg-transparent text-ink-soft border border-line active:bg-card",
  }[variant];

  const shadow =
    variant === "primary"
      ? "var(--shadow-accent)"
      : variant === "soft"
        ? "var(--shadow-soft)"
        : "none";

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`${base} ${styles}`}
      style={{ boxShadow: shadow }}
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
            className={`text-[13px] mt-0.5 ${variant === "primary" ? "text-white/85" : "text-muted"}`}
          >
            {sub}
          </span>
        )}
      </span>
    </motion.button>
  );
}
