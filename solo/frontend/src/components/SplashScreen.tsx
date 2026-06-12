import { motion } from "framer-motion";
import logoSrc from "../assets/logo.png";

/** Стартовая заставка: логотип мягко «дышит», пока приложение готовится. */
export function SplashScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background:
          "radial-gradient(120% 80% at 50% 0%, var(--color-cream) 0%, var(--color-cream-deep) 100%)",
      }}
    >
      <motion.img
        src={logoSrc}
        alt="Pausa"
        className="w-52"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: [0.9, 1, 0.98, 1] }}
        transition={{ duration: 1.4, ease: "easeInOut", times: [0, 0.4, 0.7, 1] }}
      />
    </motion.div>
  );
}
