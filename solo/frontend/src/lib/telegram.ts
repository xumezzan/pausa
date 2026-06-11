/**
 * Тонкая обёртка над Telegram WebApp SDK.
 * Вне Telegram (обычный браузер) всё мягко деградирует в demo-режим.
 */

interface TgWebApp {
  initData: string;
  initDataUnsafe: {
    user?: { id: number; first_name: string; username?: string };
    start_param?: string;
  };
  ready: () => void;
  expand: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "soft") => void;
    notificationOccurred: (type: "success" | "warning") => void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

export const tg: TgWebApp | null = window.Telegram?.WebApp ?? null;

export const isInTelegram = Boolean(tg?.initData);

export function initTelegram() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  tg.setHeaderColor("#f8f6f1");
  tg.setBackgroundColor("#f8f6f1");
}

export function getInitData(): string {
  return tg?.initData ?? "";
}

export function getTgUser() {
  return tg?.initDataUnsafe.user ?? { id: 0, first_name: "Друг", username: undefined };
}

// «Тихий режим» из настроек отключает вибрацию.
let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean) {
  hapticsEnabled = enabled;
}

export function haptic(style: "light" | "medium" | "soft" = "soft") {
  if (!hapticsEnabled) return;
  tg?.HapticFeedback?.impactOccurred(style);
}
