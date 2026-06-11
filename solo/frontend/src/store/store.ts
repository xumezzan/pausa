import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppSettings,
  DistractionType,
  Profile,
  ProgressStats,
  UrgeResult,
} from "../lib/types";
import { api } from "../lib/api";
import { setHapticsEnabled } from "../lib/telegram";

/**
 * Единый store (zustand + persist в localStorage).
 * Источник правды для UI; синхронизация с бэкендом — fire-and-forget,
 * сеть никогда не блокирует пользователя в момент импульса.
 */

interface AppState {
  profile: Profile;
  settings: AppSettings;
  progress: ProgressStats;
  notification: string | null;

  setProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  recordUrge: (args: {
    intensity: number;
    trigger: string;
    distraction: DistractionType;
    result: UrgeResult;
    minutes: number;
  }) => void;
  recordMinutes: (minutes: number) => void;
  resetHistory: () => void;
  notify: (text: string) => void;
  clearNotification: () => void;
}

const defaultSettings: AppSettings = {
  sosDuration: 5,
  favoriteDistraction: "random",
  quietMode: false,
  eveningReminder: false,
  hideProgress: false,
  theme: "lavender",
  aiMentor: true,
};

const emptyProgress = (): ProgressStats => ({
  pauses: 0,
  eased: 0,
  bit: 0,
  still: 0,
  totalMinutes: 0,
  triggers: {},
  distractions: {},
  streakDays: 0,
  lastPauseDay: null,
  weekStartISO: new Date().toISOString(),
});

const dayString = (d: Date) => d.toISOString().slice(0, 10);

/** Серия дней: сегодня уже было — без изменений; вчера было — +1; иначе заново. */
function nextStreak(p: ProgressStats): { streakDays: number; lastPauseDay: string } {
  const today = dayString(new Date());
  if (p.lastPauseDay === today) return { streakDays: Math.max(p.streakDays, 1), lastPauseDay: today };
  const yesterday = dayString(new Date(Date.now() - 86_400_000));
  return {
    streakDays: p.lastPauseDay === yesterday ? p.streakDays + 1 : 1,
    lastPauseDay: today,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: { name: "", gender: "m" as const, onboarded: false },
      settings: defaultSettings,
      progress: emptyProgress(),
      notification: null,

      setProfile: (patch) => {
        const profile = { ...get().profile, ...patch };
        set({ profile });
        // Имя и пол синхронизируем с бэкендом — бот тоже обращается правильно.
        void api.patchMe({ first_name: profile.name, gender: profile.gender });
      },

      updateSettings: (patch) => {
        const settings = { ...get().settings, ...patch };
        set({ settings });
        setHapticsEnabled(!settings.quietMode);
        document.documentElement.dataset.theme = settings.theme === "blue" ? "blue" : "";
        void api.patchSettings({
          sos_duration: settings.sosDuration,
          favorite_distraction: settings.favoriteDistraction,
          quiet_mode_enabled: settings.quietMode,
          evening_reminder_enabled: settings.eveningReminder,
          hide_progress_enabled: settings.hideProgress,
          ai_mentor_enabled: settings.aiMentor,
          theme: settings.theme,
        });
      },

      recordUrge: ({ intensity: _intensity, trigger, distraction, result, minutes }) => {
        const p = get().progress;
        set({
          progress: {
            ...p,
            pauses: p.pauses + 1,
            eased: p.eased + (result === "easier" ? 1 : 0),
            bit: p.bit + (result === "bit" ? 1 : 0),
            still: p.still + (result === "still" ? 1 : 0),
            totalMinutes: p.totalMinutes + minutes,
            triggers: { ...p.triggers, [trigger]: (p.triggers[trigger] ?? 0) + 1 },
            // Считаем отвлечение «помогло», если волна снизилась хотя бы немного.
            distractions:
              result === "still"
                ? p.distractions
                : {
                    ...p.distractions,
                    [distraction]: (p.distractions[distraction] ?? 0) + 1,
                  },
            ...nextStreak(p),
          },
        });
      },

      recordMinutes: (minutes) => {
        const p = get().progress;
        set({ progress: { ...p, totalMinutes: p.totalMinutes + minutes } });
      },

      resetHistory: () => set({ progress: emptyProgress() }),

      notify: (text) => set({ notification: text }),
      clearNotification: () => set({ notification: null }),
    }),
    {
      name: "pausa-solo",
      partialize: (s) => ({ profile: s.profile, settings: s.settings, progress: s.progress }),
      onRehydrateStorage: () => (state) => {
        // После загрузки из localStorage применяем тихий режим и тему.
        if (state) {
          setHapticsEnabled(!state.settings.quietMode);
          document.documentElement.dataset.theme =
            state.settings.theme === "blue" ? "blue" : "";
        }
      },
    },
  ),
);
