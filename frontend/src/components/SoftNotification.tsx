import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "../store/store";

/** Мягкий тост сверху экрана; закрывается сам через 3,5 секунды. */
export function SoftNotification() {
  const notification = useAppStore((s) => s.notification);
  const clear = useAppStore((s) => s.clearNotification);

  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(clear, 3500);
    return () => clearTimeout(t);
  }, [notification, clear]);

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: "spring", damping: 22, stiffness: 260 }}
          className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto"
        >
          <div className="bg-ink text-cream rounded-2xl px-5 py-4 shadow-soft text-[14px] leading-snug">
            {notification}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
