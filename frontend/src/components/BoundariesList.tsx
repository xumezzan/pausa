import { motion } from "framer-motion";
import { useAppStore } from "../store/store";
import { haptic } from "../lib/telegram";

/** Список договорённостей пары с мягкими переключателями. */
export function BoundariesList() {
  const boundaries = useAppStore((s) => s.boundaries);
  const toggle = useAppStore((s) => s.toggleBoundary);

  return (
    <div className="flex flex-col gap-3">
      {boundaries.map((rule) => (
        <button
          key={rule.key}
          onClick={() => {
            haptic("light");
            toggle(rule.key);
          }}
          className="bg-card rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4 text-left"
        >
          <span
            className={`text-[15px] leading-snug flex-1 ${rule.enabled ? "text-ink" : "text-muted"}`}
          >
            {rule.text}
          </span>
          <span
            className="w-12 h-7 rounded-full p-1 shrink-0 transition-colors"
            style={{
              background: rule.enabled ? "var(--color-status-green)" : "var(--color-line)",
            }}
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="block w-5 h-5 bg-white rounded-full shadow"
              style={{ marginLeft: rule.enabled ? "auto" : 0 }}
            />
          </span>
        </button>
      ))}
    </div>
  );
}
