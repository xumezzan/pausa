import type { ReactNode } from "react";
import { motion } from "framer-motion";

/** Обёртка экрана: мягкое появление + мобильные отступы. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="max-w-md mx-auto px-5 pb-nav min-h-dvh"
    >
      {children}
    </motion.div>
  );
}
