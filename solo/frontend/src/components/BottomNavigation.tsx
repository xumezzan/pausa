import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";

const TABS = [
  { to: "/", label: "Сегодня", icon: SunIcon },
  { to: "/sos", label: "SOS", icon: PauseIcon },
  { to: "/games", label: "Игры", icon: GameIcon },
  { to: "/progress", label: "Прогресс", icon: ChartIcon },
  { to: "/settings", label: "Настройки", icon: GearIcon },
];

/** Нижняя навигация — плавающая панель со стеклом, 5 вкладок. */
export function BottomNavigation() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none px-5"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
    >
      <div
        className="pointer-events-auto mx-auto max-w-[22rem] flex rounded-[1.75rem] px-1.5 py-1.5"
        style={{
          background: "rgba(255, 253, 251, 0.82)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          boxShadow: "var(--shadow-lift)",
          border: "1px solid rgba(255,255,255,0.6)",
        }}
      >
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className="relative flex-1 flex flex-col items-center gap-1 py-2 text-[10.5px] font-semibold"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="navActive"
                    className="absolute inset-0 rounded-[1.25rem]"
                    style={{ background: "var(--color-accent-soft)" }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span
                  className={`relative transition-colors duration-200 ${isActive ? "text-accent-deep" : "text-muted"}`}
                >
                  <Icon />
                </span>
                <span
                  className={`relative transition-colors duration-200 ${isActive ? "text-accent-deep" : "text-muted"}`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function SunIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 9v6M14 9v6" />
    </svg>
  );
}

function GameIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}>
      <rect x="3" y="7" width="18" height="11" rx="4" />
      <path d="M8 11v3M6.5 12.5h3" />
      <circle cx="16" cy="11.5" r="0.8" fill="currentColor" />
      <circle cx="18" cy="13.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}>
      <path d="M4 20V10M10 20V4M16 20v-7M21 20H3" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" {...stroke}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.5-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-1-2 3.5 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.5 2.3-1a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3 1 2-3.5-2-1.5c.07-.4.1-.8.1-1.2z" />
    </svg>
  );
}
