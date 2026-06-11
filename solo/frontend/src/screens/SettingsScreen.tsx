import { motion } from "framer-motion";
import { Page } from "../components/Page";
import { DISTRACTION_META } from "../content/texts";
import { useAppStore } from "../store/store";
import { isMockMode } from "../lib/api";
import { haptic } from "../lib/telegram";
import type { AppSettings, DistractionType, Gender } from "../lib/types";

const DURATIONS: AppSettings["sosDuration"][] = [3, 5, 10];
const FAVORITES: (DistractionType | "random")[] = [
  "random",
  "breathing",
  "body",
  "game",
  "motivation",
];

/** Настройки: всё локально и приватно. */
export function SettingsScreen() {
  const settings = useAppStore((s) => s.settings);
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetHistory = useAppStore((s) => s.resetHistory);
  const notify = useAppStore((s) => s.notify);

  return (
    <Page>
      <header className="pt-6 pb-5">
        <h1 className="text-2xl font-extrabold">Настройки</h1>
        {isMockMode && (
          <p className="text-[12px] text-muted mt-1">
            Demo-режим: данные хранятся только на этом устройстве.
          </p>
        )}
      </header>

      <Section title="Профиль">
        <input
          value={profile.name}
          onChange={(e) => setProfile({ name: e.target.value.slice(0, 30) })}
          placeholder="Твоё имя"
          className="w-full bg-card rounded-2xl px-5 py-3.5 text-[15px] font-semibold shadow-soft outline-none placeholder:text-muted/50 placeholder:font-normal"
        />
        <div className="flex gap-2">
          {(
            [
              { key: "m", label: "👨 Мужской" },
              { key: "f", label: "👩 Женский" },
            ] as { key: Gender; label: string }[]
          ).map((opt) => (
            <button
              key={opt.key}
              onClick={() => {
                haptic("light");
                setProfile({ gender: opt.key });
              }}
              className={`flex-1 rounded-2xl py-3 font-semibold text-[14px] transition-colors ${
                profile.gender === opt.key ? "bg-accent text-white" : "bg-card shadow-soft"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Длительность SOS">
        <div className="flex gap-2">
          {DURATIONS.map((m) => (
            <button
              key={m}
              onClick={() => {
                haptic("light");
                updateSettings({ sosDuration: m });
              }}
              className={`flex-1 rounded-2xl py-3 font-bold transition-colors ${
                settings.sosDuration === m ? "bg-accent text-white" : "bg-card shadow-soft"
              }`}
            >
              {m} мин
            </button>
          ))}
        </div>
      </Section>

      <Section title="Любимое отвлечение">
        <div className="flex flex-wrap gap-2">
          {FAVORITES.map((f) => (
            <button
              key={f}
              onClick={() => {
                haptic("light");
                updateSettings({ favoriteDistraction: f });
              }}
              className={`rounded-2xl px-4 py-2.5 text-[14px] font-semibold transition-colors ${
                settings.favoriteDistraction === f
                  ? "bg-accent text-white"
                  : "bg-card shadow-soft"
              }`}
            >
              {f === "random" ? "🎲 Случайное" : `${DISTRACTION_META[f].emoji} ${DISTRACTION_META[f].label}`}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Режим">
        <ToggleRow
          label="Тихий режим"
          sub="Без вибрации"
          value={settings.quietMode}
          onChange={(v) => updateSettings({ quietMode: v })}
        />
        <ToggleRow
          label="Напоминание вечером"
          sub="Бот мягко напомнит про паузу. Только тебе."
          value={settings.eveningReminder}
          onChange={(v) => updateSettings({ eveningReminder: v })}
        />
        <ToggleRow
          label="Скрыть прогресс"
          sub="Цифры не будут показываться"
          value={settings.hideProgress}
          onChange={(v) => updateSettings({ hideProgress: v })}
        />
        <ToggleRow
          label="AI-наставник"
          sub="Короткие подсказки в момент волны"
          value={settings.aiMentor}
          onChange={(v) => updateSettings({ aiMentor: v })}
        />
      </Section>

      <Section title="Тема">
        <div className="flex gap-2">
          {(["lavender", "blue"] as const).map((t) => (
            <button
              key={t}
              onClick={() => updateSettings({ theme: t })}
              className={`flex-1 rounded-2xl py-3 font-semibold text-[14px] transition-colors ${
                settings.theme === t ? "bg-accent text-white" : "bg-card shadow-soft"
              }`}
            >
              {t === "lavender" ? "🪻 Лаванда" : "🌊 Синяя"}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Приватность">
        <button
          onClick={() => {
            resetHistory();
            notify("История удалена. Чистый лист.");
          }}
          className="bg-card rounded-3xl px-5 py-4 shadow-soft text-left w-full"
        >
          <span className="font-semibold text-[15px]">🗑️ Удалить историю</span>
          <span className="block text-[13px] text-muted mt-0.5">
            Статистика и серия будут очищены
          </span>
        </button>
        <p className="text-[12px] text-muted leading-relaxed px-1">
          Pausa — личное пространство. Никто, кроме тебя, не видит твои паузы,
          триггеры и прогресс.
        </p>
        <p className="text-[12px] text-muted leading-relaxed px-1">
          Pausa — инструмент самопомощи, а не медицинский сервис. Приложение не
          ставит диагнозы и не заменяет помощь специалиста, если она нужна.
        </p>
      </Section>
    </Page>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-7">
      <h2 className="font-bold text-[15px] mb-3">{title}</h2>
      <div className="flex flex-col gap-2.5">{children}</div>
    </section>
  );
}

function ToggleRow({
  label,
  sub,
  value,
  onChange,
}: {
  label: string;
  sub: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => {
        haptic("light");
        onChange(!value);
      }}
      className="bg-card rounded-3xl px-5 py-4 shadow-soft flex items-center gap-4 text-left w-full"
    >
      <span className="flex flex-col flex-1">
        <span className="font-semibold text-[15px]">{label}</span>
        <span className="text-[13px] text-muted mt-0.5">{sub}</span>
      </span>
      <span
        className="w-12 h-7 rounded-full p-1 shrink-0 transition-colors"
        style={{ background: value ? "var(--color-success)" : "var(--color-line)" }}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="block w-5 h-5 bg-white rounded-full shadow"
          style={{ marginLeft: value ? "auto" : 0 }}
        />
      </span>
    </button>
  );
}
