import { getInitData } from "./telegram";

/**
 * API-клиент. Если VITE_API_URL не задан — приложение работает в
 * demo-режиме: store хранит всё в localStorage, сетевые вызовы пропускаются.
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
  patchMe: (patch: { first_name?: string; gender?: string }) =>
    request("/me", { method: "PATCH", body: JSON.stringify(patch) }),

  urgeStart: (intensity: number, trigger: string) =>
    request<{ id: number }>("/urge/start", {
      method: "POST",
      body: JSON.stringify({ intensity, trigger }),
    }),
  urgeComplete: (id: number, result: string, selected_distraction: string) =>
    request(`/urge/${id}/complete`, {
      method: "PATCH",
      body: JSON.stringify({ result, selected_distraction }),
    }),

  distractionStart: (type: string) =>
    request<{ id: number }>("/distractions/start", {
      method: "POST",
      body: JSON.stringify({ type }),
    }),
  distractionComplete: (id: number, duration_seconds: number) =>
    request(`/distractions/${id}/complete`, {
      method: "PATCH",
      body: JSON.stringify({ duration_seconds }),
    }),

  getWeekProgress: () =>
    request<{
      pauses: number;
      eased: number;
      top_trigger: string | null;
      best_distraction: string | null;
      total_minutes: number;
    }>("/progress/week"),

  getSettings: () => request<Record<string, unknown>>("/settings"),
  patchSettings: (patch: Record<string, unknown>) =>
    request("/settings", { method: "PATCH", body: JSON.stringify(patch) }),
};
