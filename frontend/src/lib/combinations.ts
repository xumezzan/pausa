import type { CombinationResult, RiskLevel, StatusType } from "./types";

/**
 * Матрица режима «Нас обоих тянет»: по двум статусам выдаёт
 * мягкий текст и набор действий. Красный и серый имеют приоритет —
 * граница важнее желания.
 */
export function getCombination(a: StatusType, b: StatusType): CombinationResult {
  const pair = [a, b];
  const has = (s: StatusType) => pair.includes(s);

  if (has("red")) {
    return {
      title: "Сначала — уважение к паузе",
      text: "Один из вас выбрал паузу. Это нужно уважить. Пауза — не отказ от любви, а забота о спокойствии.",
      actions: [
        { label: "Принять паузу", emoji: "🤍" },
        { label: "Отправить поддержку", to: "/support", emoji: "💌" },
        { label: "Вернуться позже", emoji: "🕒" },
      ],
    };
  }

  if (has("gray")) {
    return {
      title: "Один из вас устал",
      text: "Сегодня лучше без темы близости. Усталость — это не отказ, это состояние. Можно просто побыть рядом.",
      actions: [
        { label: "Выбрать нежность", to: "/calm", emoji: "🤗" },
        { label: "Вернуться позже", emoji: "🕒" },
      ],
    };
  }

  if (a === "green" && b === "green") {
    return {
      title: "Вы оба открыты к близости",
      text: "Вы оба открыты к близости. Главное — спокойствие, согласие и уважение. Не спешите. Выбирайте друг друга, а не автопилот.",
      actions: [
        { label: "Завершить", emoji: "🤍" },
        { label: "Поговорить после", emoji: "💬" },
        { label: "Напомнить проверить состояние", emoji: "⏰" },
      ],
    };
  }

  if (a === "yellow" && b === "yellow") {
    return {
      title: "Вы оба на сильной волне",
      text: "Вы оба сейчас на сильной волне. Не принимайте решение на пике. Сначала 5 минут паузы, потом выберете спокойнее.",
      actions: [
        { label: "Начать общую паузу", to: "/sos", emoji: "🌊" },
        { label: "30 минут без автопилота", emoji: "⏳" },
        { label: "Просто обняться", emoji: "🤗" },
        { label: "Поговорить", emoji: "💬" },
      ],
    };
  }

  if (has("green") && has("yellow")) {
    return {
      title: "Разная сила волны",
      text: "У одного из вас желание спокойное, у другого — сильное и импульсивное. Лучше сначала пройти 5 минут Pausa.",
      actions: [
        { label: "Начать общую паузу", to: "/sos", emoji: "🌊" },
        { label: "Выбрать нежность", to: "/calm", emoji: "🤗" },
        { label: "Отложить на 30 минут", emoji: "⏳" },
      ],
    };
  }

  // Комбинации с синим: кто-то хочет нежности без давления.
  return {
    title: "Нежность без давления",
    text: "Кому-то из вас сейчас нужна нежность, а не страсть. Это тоже близость. Выберите тёплый формат без ожиданий.",
    actions: [
      { label: "Выбрать нежность", to: "/calm", emoji: "🤗" },
      { label: "Начать общую паузу", to: "/sos", emoji: "🌊" },
      { label: "Поговорить", emoji: "💬" },
    ],
  };
}

/** Общий уровень «риска автопилота» для пары. */
export function getRisk(mine: StatusType | null, partner: StatusType | null): RiskLevel {
  if (mine === "yellow" && partner === "yellow") return "high";
  if (mine === "yellow" || partner === "yellow") return "attention";
  return "calm";
}

export const RISK_META: Record<RiskLevel, { label: string; color: string; soft: string }> = {
  calm: {
    label: "Автопилот: спокойно",
    color: "var(--color-status-green)",
    soft: "var(--color-status-green-soft)",
  },
  attention: {
    label: "Автопилот: внимание",
    color: "var(--color-status-yellow)",
    soft: "var(--color-status-yellow-soft)",
  },
  high: {
    label: "Автопилот: высокая волна",
    color: "var(--color-status-red)",
    soft: "var(--color-status-red-soft)",
  },
};
