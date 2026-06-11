import { motion } from "framer-motion";
import logoSrc from "../assets/logo.png";

export function SplashScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 flex items-center justify-center"
      style={{ background: "var(--color-bg)" }}
    >
      <motion.img
        src={logoSrc}
        alt="Pausa"
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-52"
      />
    </motion.div>
  );
}
