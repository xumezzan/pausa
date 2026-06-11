import type { DistractionType, Gender, UrgeResult } from "../lib/types";

/** Выбор формы по полу: word(g, "прошёл", "прошла"). */
export const word = (g: Gender, m: string, f: string) => (g === "f" ? f : m);

/**
 * Все тексты интерфейса. Тон: пауза, волна, контроль, выбор, спокойствие,
 * сила, прогресс, переключение. Никогда: провал, проигрыш, слабость, стыд.
 */

export const HOME = {
  title: "Pausa",
  subtitle: "Когда накрыло — нажми паузу.",
};

export const SOS = {
  intro:
    "Окей. Тебя накрыло.\nЭто не приказ. Это просто волна.\nСейчас твоя задача — пройти следующие {m} минут.",
  start: "Начать {m} минут",
  intensityTitle: "Насколько сильно накрыло?",
  triggerTitle: "Что под этим?",
  distractionTitle: "Чем переключимся?",
  random: "Удиви меня",
};

export const TRIGGERS = [
  "скука",
  "стресс",
  "одиночество",
  "усталость",
  "тревога",
  "привычка",
  "прокрастинация",
  "телефон в кровати",
  "соцсети",
  "переписка",
  "не знаю",
];

export const DISTRACTION_META: Record<
  DistractionType,
  { emoji: string; label: string; sub: string }
> = {
  breathing: { emoji: "🌬️", label: "Дыхание", sub: "Вдох 4 — пауза 2 — выдох 6" },
  body: { emoji: "🏃", label: "Тело", sub: "Переключи мозг через движение" },
  game: { emoji: "🎮", label: "Мини-игра", sub: "Займи внимание полностью" },
  motivation: { emoji: "⚡", label: "Мотивация", sub: "Вспомни, кем хочешь стать" },
};

export const PHYSICAL_TASKS = [
  { emoji: "🏋️", label: "20 приседаний" },
  { emoji: "💪", label: "10 отжиманий" },
  { emoji: "💧", label: "Умыться холодной водой" },
  { emoji: "🚪", label: "Выйти из комнаты" },
  { emoji: "🪟", label: "Открыть окно" },
  { emoji: "🥤", label: "Выпить воды" },
  { emoji: "🚶", label: "Пройтись 3 минуты" },
  { emoji: "📵", label: "Убрать телефон на стол" },
];

/** Мотивация: пары [мужская форма, женская форма]. */
const MOTIVATION_PAIRS: [string, string][] = [
  ["Ты не обязан выполнять каждую мысль.", "Ты не обязана выполнять каждую мысль."],
  [
    "Мысль — это уведомление. Ты сам решаешь, нажимать или нет.",
    "Мысль — это уведомление. Ты сама решаешь, нажимать или нет.",
  ],
  [
    "Сейчас мозг просит быстрый кайф. Но ты можешь выбрать силу.",
    "Сейчас мозг просит быстрый кайф. Но ты можешь выбрать силу.",
  ],
  ["Каждая пауза тренирует контроль.", "Каждая пауза тренирует контроль."],
  [
    "Ты не проигрываешь желанию. Ты учишься управлять им.",
    "Ты не проигрываешь желанию. Ты учишься управлять им.",
  ],
  ["Желание — это волна. Она поднимется и спадёт.", "Желание — это волна. Она поднимется и спадёт."],
  [
    "Не нужно решать всю жизнь. Нужно пройти только 5 минут.",
    "Не нужно решать всю жизнь. Нужно пройти только 5 минут.",
  ],
  [
    "Просто отложи на 5 минут. Это всё, что нужно сейчас.",
    "Просто отложи на 5 минут. Это всё, что нужно сейчас.",
  ],
];

export function motivationTexts(g: Gender): string[] {
  return MOTIVATION_PAIRS.map((p) => (g === "f" ? p[1] : p[0]));
}

export const GOAL_MODE = {
  title: "Ты сейчас хочешь быстрый дофамин.",
  text: "Но твоя большая цель важнее.",
  actions: [
    { emoji: "🐍", label: "Открыть задачу по Python" },
    { emoji: "💼", label: "Поработать 10 минут" },
    { emoji: "📝", label: "Сделать план" },
    { emoji: "🌳", label: "Выйти на прогулку" },
    { emoji: "📖", label: "Прочитать 1 страницу" },
    { emoji: "🧹", label: "Убрать комнату" },
    { emoji: "🏋️", label: "Сделать упражнение" },
  ],
};

export const COMPLETION = {
  question: "Желание стало слабее?",
  answers: [
    { key: "easier", label: "Да, стало легче", emoji: "💪" },
    { key: "bit", label: "Немного", emoji: "🙂" },
    { key: "still", label: "Нет, ещё накрывает", emoji: "🌊" },
  ] as { key: UrgeResult; label: string; emoji: string }[],
  nextActions: [
    { label: "Ещё 5 минут", action: "again", emoji: "🔄" },
    { label: "Мини-игра", action: "game", emoji: "🎮" },
    { label: "Физическое действие", action: "body", emoji: "🏃" },
    { label: "Дыхание", action: "breathing", emoji: "🌬️" },
    { label: "Выйти из приложения", action: "exit", emoji: "🚪" },
  ],
};

/** Раздел «Отвлеки меня»: 4 категории карточек. */
export const DISTRACT_SECTIONS = [
  {
    key: "body",
    title: "Быстрое тело",
    sub: "Переключи мозг через движение.",
    cards: [
      { emoji: "🏋️", label: "20 приседаний", kind: "do" },
      { emoji: "💧", label: "Умыться", kind: "do" },
      { emoji: "🚶", label: "Прогулка", kind: "do" },
      { emoji: "🤸", label: "Растяжка", kind: "do" },
      { emoji: "🥤", label: "Вода", kind: "do" },
    ],
  },
  {
    key: "brain",
    title: "Быстрый мозг",
    sub: "Займи внимание задачей.",
    cards: [
      { emoji: "🧩", label: "Логика", kind: "route", to: "/tasks" },
      { emoji: "🔢", label: "Память", kind: "route", to: "/games/memory" },
      { emoji: "➕", label: "Математика", kind: "route", to: "/games/math" },
      { emoji: "👀", label: "Внимание", kind: "route", to: "/games/find-odd" },
      { emoji: "⚡", label: "Реакция", kind: "route", to: "/games/tap-color" },
    ],
  },
  {
    key: "goal",
    title: "Быстрая цель",
    sub: "Вернись к тому, кем хочешь стать.",
    cards: [
      { emoji: "🐍", label: "Кодить 10 минут", kind: "do" },
      { emoji: "📝", label: "План на завтра", kind: "do" },
      { emoji: "💰", label: "Деньги / цели", kind: "do" },
      { emoji: "📚", label: "Обучение", kind: "do" },
      { emoji: "🧹", label: "Порядок", kind: "do" },
    ],
  },
  {
    key: "calm",
    title: "Быстрое спокойствие",
    sub: "Снизь напряжение.",
    cards: [
      { emoji: "🌬️", label: "Дыхание", kind: "route", to: "/breathing" },
      { emoji: "⏱️", label: "Таймер", kind: "route", to: "/timer" },
      { emoji: "📜", label: "Медленный текст", kind: "route", to: "/motivation" },
      { emoji: "😌", label: "Закрыть глаза", kind: "do" },
      { emoji: "🧘", label: "Расслабить тело", kind: "do" },
    ],
  },
] as const;

/** «Быстрое задание» — задачи для мозга. */
export const BRAIN_TASKS = [
  { emoji: "➕", label: "Реши простой пример", sub: "Например: 7 + 8, 12 − 5, 4 × 3" },
  { emoji: "🧩", label: "Логический вопрос", sub: "Что тяжелее: кг пуха или кг камней?" },
  { emoji: "🌍", label: "Вспомни 5 стран", sub: "На одну букву. Вслух или про себя" },
  { emoji: "🎯", label: "Назови 5 своих целей", sub: "Больших или маленьких" },
  { emoji: "📝", label: "Напиши 3 дела на завтра", sub: "Прямо сейчас, коротко" },
  { emoji: "⏱️", label: "Выбери одну задачу на 10 минут", sub: "И начни её" },
];

export const GAMES = [
  {
    id: "tap-color",
    emoji: "🟢",
    title: "Tap Color",
    sub: "Нажимай только зелёные. Красные — нельзя.",
  },
  {
    id: "memory",
    emoji: "🔢",
    title: "Memory Flash",
    sub: "Запомни 5 чисел за 3 секунды.",
  },
  {
    id: "find-odd",
    emoji: "👀",
    title: "Find Odd",
    sub: "Найди отличающийся элемент.",
  },
  {
    id: "math",
    emoji: "➕",
    title: "Quick Math",
    sub: "Быстрые простые примеры.",
  },
  {
    id: "calm-tap",
    emoji: "🌊",
    title: "Calm Tap",
    sub: "Нажимай в ритме дыхания.",
  },
] as const;

/** Итог SOS-паузы — с правильным родом. */
export function completionTitle(g: Gender): string {
  return `Ты ${word(g, "прошёл", "прошла")} паузу.\nЭто уже победа.`;
}

export function completionResponses(g: Gender): Record<UrgeResult, string> {
  return {
    easier: `${word(g, "Красавчик", "Красавица")}. Ты не ${word(g, "пошёл", "пошла")} на автопилоте. Ты ${word(g, "вернул", "вернула")} управление.`,
    bit: "Хорошо. Даже маленькое снижение — это прогресс. Давай ещё один короткий раунд.",
    still: "Нормально. Иногда волна сильная. Не спорим с ней — просто запускаем второй круг.",
  };
}

const PRAISE_PAIRS: [string, string][] = [
  ["Красава. Это уже контроль.", "Красава. Это уже контроль."],
  ["Пауза сделана. Волна тише.", "Пауза сделана. Волна тише."],
  ["Ты переключился. Это сила.", "Ты переключилась. Это сила."],
  ["Хороший выбор. Управление у тебя.", "Хороший выбор. Управление у тебя."],
];

export function randomPraise(g: Gender = "m"): string {
  const pair = PRAISE_PAIRS[Math.floor(Math.random() * PRAISE_PAIRS.length)];
  return g === "f" ? pair[1] : pair[0];
}

export function randomMotivation(g: Gender = "m"): string {
  const texts = motivationTexts(g);
  return texts[Math.floor(Math.random() * texts.length)];
}

export const ONBOARDING = {
  points: [
    { emoji: "🌊", text: "Желание — это волна. Она поднимается и спадает сама." },
    { emoji: "⏸️", text: "5 минут паузы вместо автопилота — это всё, что нужно." },
    { emoji: "🔒", text: "Всё приватно. Твои паузы и триггеры видишь только ты." },
  ],
  next: "Дальше",
  profileTitle: "Как к тебе обращаться?",
  nameLabel: "Имя",
  genderLabel: "Чтобы приложение обращалось правильно",
  start: "Начать",
};

export function randomPhysicalTask() {
  return PHYSICAL_TASKS[Math.floor(Math.random() * PHYSICAL_TASKS.length)];
}
