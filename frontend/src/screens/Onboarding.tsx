import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ONBOARDING } from "../content/texts";
import { useAppStore } from "../store/store";
import { BigActionButton } from "../components/BigActionButton";

export function Onboarding() {
  const navigate = useNavigate();
  const complete = useAppStore((s) => s.completeOnboarding);

  function finish(to: string) {
    complete();
    navigate(to);
  }

  return (
    <div className="max-w-md mx-auto px-6 min-h-dvh flex flex-col justify-center py-10 gap-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center"
      >
        <div className="text-5xl mb-4">🤍</div>
        <h1 className="text-3xl font-extrabold tracking-tight">{ONBOARDING.title}</h1>
        <p className="text-muted text-[15px] leading-relaxed mt-3 px-2">
          {ONBOARDING.subtitle}
        </p>
      </motion.div>

      <div className="flex flex-col gap-3">
        {ONBOARDING.points.map((p, i) => (
          <motion.div
            key={p.text}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.12 }}
            className="bg-card rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4"
          >
            <span className="text-2xl">{p.emoji}</span>
            <span className="text-[14px] leading-snug">{p.text}</span>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55 }}
        className="flex flex-col gap-3"
      >
        <BigActionButton label={ONBOARDING.start} emoji="🌿" variant="primary" onClick={() => finish("/")} />
        <BigActionButton label={ONBOARDING.invite} emoji="💌" onClick={() => finish("/invite")} />
        <BigActionButton label={ONBOARDING.solo} variant="outline" onClick={() => finish("/")} />
      </motion.div>
    </div>
  );
}
