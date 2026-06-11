import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "../store/store";
import { CHECKIN_TITLE, FEELINGS, SHAME_RESPONSE } from "../content/texts";
import type { Feeling } from "../lib/types";
import { haptic } from "../lib/telegram";

/**
 * После-событийный check-in: нижний лист с выбором чувства.
 * При «стыд/пустота» показываем поддерживающий текст вместо закрытия.
 */
export function CheckInModal() {
  const open = useAppStore((s) => s.checkinOpen);
  const close = useAppStore((s) => s.closeCheckin);
  const [shameShown, setShameShown] = useState(false);

  function pick(feeling: Feeling) {
    haptic("light");
    if (feeling === "shame" && !shameShown) {
      setShameShown(true);
      return;
    }
    setShameShown(false);
    close(feeling);
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-ink/30 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => close()}
          />
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-[2rem] p-6 max-w-md mx-auto"
            style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
          >
            {shameShown ? (
              <div className="flex flex-col gap-5">
                <div className="text-3xl">🌧️</div>
                <p className="text-[16px] leading-relaxed">{SHAME_RESPONSE}</p>
                <button
                  onClick={() => pick("shame")}
                  className="bg-accent text-white font-semibold rounded-2xl py-4"
                >
                  Понятно, спасибо
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold mb-4">{CHECKIN_TITLE}</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {FEELINGS.map((f) => (
                    <button
                      key={f.key}
                      onClick={() => pick(f.key)}
                      className="bg-cream rounded-2xl px-4 py-3.5 text-left text-[14px] font-semibold active:bg-accent-soft transition-colors"
                    >
                      <span className="mr-2">{f.emoji}</span>
                      {f.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
