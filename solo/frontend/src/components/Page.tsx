import type { ReactNode } from "react";
import { motion } from "framer-motion";

/** Обёртка экрана: мягкое появление + мобильные отступы. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-md mx-auto px-5 pb-nav min-h-dvh"
    >
      {children}
    </motion.div>
  );
}
