import { getInitData } from "./telegram";

/**
 * API-клиент. Если VITE_API_URL не задан — приложение работает в
 * demo-режиме: store сам хранит всё в localStorage, а сетевые вызовы
 * тихо пропускаются. Это позволяет смотреть UI без бэкенда.
 */
const API_URL: string | undefined = import.meta.env.VITE_API_URL;

export const isMockMode = !API_URL;

let token: string | null = null;

async function request<T>(path: string, options: RequestInit = {}): Promise<T | null> {
  if (isMockMode) return null;
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    // Бэкенд недоступен — UI продолжает работать на локальном состоянии.
    return null;
  }
}

export const api = {
  /** Обмен Telegram initData на JWT. */
  async authTelegram(): Promise<boolean> {
    const data = await request<{ token: string }>("/auth/telegram", {
      method: "POST",
      body: JSON.stringify({ init_data: getInitData() }),
    });
    if (data?.token) {
      token = data.token;
      return true;
    }
    return false;
  },

  me: () => request<{ id: number; first_name: string }>("/me"),

  createInvite: () =>
    request<{ invite_code: string; link: string }>("/couples/invite", { method: "POST" }),
  joinCouple: (code: string) =>
    request("/couples/join", { method: "POST", body: JSON.stringify({ invite_code: code }) }),
  getCouple: () =>
    request<{ partner: { first_name: string } | null; status: string }>("/couples/current"),
  leaveCouple: () => request("/couples/current", { method: "DELETE" }),

  postStatus: (status_type: string) =>
    request("/statuses", { method: "POST", body: JSON.stringify({ status_type }) }),
  getStatuses: () =>
    request<{
      mine: { status_type: string; created_at: string } | null;
      partner: { status_type: string; created_at: string } | null;
    }>("/statuses/current"),

  startSos: (mode: string) =>
    request<{ id: number }>("/sos/start", { method: "POST", body: JSON.stringify({ mode }) }),
  completeSos: (id: number, result: string, trigger: string | null) =>
    request(`/sos/${id}/complete`, {
      method: "PATCH",
      body: JSON.stringify({ result, trigger }),
    }),

  getBoundaries: () =>
    request<{ id: number; rule_key: string; enabled: boolean }[]>("/boundaries"),
  patchBoundary: (id: number, enabled: boolean) =>
    request(`/boundaries/${id}`, { method: "PATCH", body: JSON.stringify({ enabled }) }),

  sendSupport: (message_type: string, text: string) =>
    request("/support-message", {
      method: "POST",
      body: JSON.stringify({ message_type, text }),
    }),

  getWeekProgress: () =>
    request<{
      pauses: number;
      calmer: number;
      respected: number;
      top_trigger: string | null;
      top_actions: string[];
    }>("/progress/week"),

  postCheckin: (feeling: string) =>
    request("/checkins", { method: "POST", body: JSON.stringify({ feeling }) }),
};
