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
  openTelegramLink: (url: string) => void;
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
  tg.setHeaderColor("#faf6f0");
  tg.setBackgroundColor("#faf6f0");
}

export function getInitData(): string {
  return tg?.initData ?? "";
}

export function getTgUser() {
  return tg?.initDataUnsafe.user ?? { id: 0, first_name: "Гость", username: undefined };
}

export function haptic(style: "light" | "medium" | "soft" = "soft") {
  tg?.HapticFeedback?.impactOccurred(style);
}

export function shareInvite(link: string, text: string) {
  const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
  if (tg) tg.openTelegramLink(url);
  else window.open(url, "_blank");
}
