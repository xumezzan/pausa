import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  BoundaryRule,
  Feeling,
  MyStatus,
  PartnerState,
  ProgressStats,
  StatusType,
} from "../lib/types";
import { DEFAULT_BOUNDARIES } from "../content/texts";
import { api, isMockMode } from "../lib/api";

/**
 * Единый store приложения (zustand + persist в localStorage).
 * Источник правды для UI; в проде синхронизируется с бэкендом
 * fire-and-forget вызовами — UI никогда не блокируется сетью.
 */

interface AppState {
  onboarded: boolean;
  myStatus: MyStatus | null;
  partner: PartnerState;
  boundaries: BoundaryRule[];
  progress: ProgressStats;
  notification: string | null;
  checkinOpen: boolean;
  lastCheckinFeeling: Feeling | null;

  completeOnboarding: () => void;
  setStatus: (type: StatusType) => void;
  connectPartner: (name: string) => void;
  disconnectPartner: () => void;
  toggleBoundary: (key: string) => void;
  recordPause: () => void;
  recordSosComplete: (trigger: string, action: string) => void;
  recordBoundaryRespected: () => void;
  notify: (text: string) => void;
  clearNotification: () => void;
  openCheckin: () => void;
  closeCheckin: (feeling?: Feeling) => void;
  resetHistory: () => void;
}

const emptyProgress = (): ProgressStats => ({
  pausesChosen: 0,
  autopilotAvoided: 0,
  boundariesRespected: 0,
  sosCompleted: 0,
  triggers: {},
  helpedActions: {},
  weekStartISO: new Date().toISOString(),
});

/** В demo-режиме у партнёра живой статус, чтобы экраны было видно целиком. */
const mockPartner: PartnerState = {
  connected: true,
  name: "Миша",
  status: "yellow",
  statusAt: new Date().toISOString(),
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      onboarded: false,
      myStatus: null,
      partner: isMockMode ? mockPartner : { connected: false, name: null, status: null, statusAt: null },
      boundaries: DEFAULT_BOUNDARIES.map((b) => ({ ...b, enabled: true })),
      progress: emptyProgress(),
      notification: null,
      checkinOpen: false,
      lastCheckinFeeling: null,

      completeOnboarding: () => set({ onboarded: true }),

      setStatus: (type) => {
        set({ myStatus: { type, createdAt: new Date().toISOString() } });
        void api.postStatus(type);
      },

      connectPartner: (name) =>
        set({ partner: { connected: true, name, status: null, statusAt: null } }),

      disconnectPartner: () => {
        set({ partner: { connected: false, name: null, status: null, statusAt: null } });
        void api.leaveCouple();
      },

      toggleBoundary: (key) =>
        set({
          boundaries: get().boundaries.map((b) =>
            b.key === key ? { ...b, enabled: !b.enabled } : b,
          ),
        }),

      recordPause: () => {
        const p = get().progress;
        set({ progress: { ...p, pausesChosen: p.pausesChosen + 1 } });
      },

      recordSosComplete: (trigger, action) => {
        const p = get().progress;
        set({
          progress: {
            ...p,
            sosCompleted: p.sosCompleted + 1,
            pausesChosen: p.pausesChosen + 1,
            autopilotAvoided:
              action === "Мы оба спокойно выбираем близость"
                ? p.autopilotAvoided
                : p.autopilotAvoided + 1,
            triggers: { ...p.triggers, [trigger]: (p.triggers[trigger] ?? 0) + 1 },
            helpedActions: {
              ...p.helpedActions,
              [action]: (p.helpedActions[action] ?? 0) + 1,
            },
          },
        });
      },

      recordBoundaryRespected: () => {
        const p = get().progress;
        set({ progress: { ...p, boundariesRespected: p.boundariesRespected + 1 } });
      },

      notify: (text) => set({ notification: text }),
      clearNotification: () => set({ notification: null }),

      openCheckin: () => set({ checkinOpen: true }),
      closeCheckin: (feeling) => {
        set({ checkinOpen: false, lastCheckinFeeling: feeling ?? null });
        if (feeling) void api.postCheckin(feeling);
      },

      resetHistory: () => set({ progress: emptyProgress(), lastCheckinFeeling: null }),
    }),
    {
      name: "pausa-couple",
      // Уведомления и модалки — не персистим.
      partialize: (s) => ({
        onboarded: s.onboarded,
        myStatus: s.myStatus,
        partner: s.partner,
        boundaries: s.boundaries,
        progress: s.progress,
      }),
    },
  ),
);
