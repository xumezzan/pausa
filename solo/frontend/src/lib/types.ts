/** Пол — для корректных обращений: «прошёл/прошла», «Красавчик/Красавица». */
export type Gender = "m" | "f";

export interface Profile {
  name: string;
  gender: Gender;
  onboarded: boolean;
}

/** Тип отвлечения в SOS и каталоге. */
export type DistractionType = "breathing" | "body" | "game" | "motivation";

/** Ответ на вопрос «Желание стало слабее?» */
export type UrgeResult = "easier" | "bit" | "still";

export interface AppSettings {
  sosDuration: 3 | 5 | 10; // минуты
  favoriteDistraction: DistractionType | "random";
  quietMode: boolean; // без вибрации
  eveningReminder: boolean; // личное напоминание от бота
  hideProgress: boolean;
  theme: "lavender" | "blue";
  aiMentor: boolean;
}

export interface ProgressStats {
  pauses: number; // сколько раз прошёл паузу
  eased: number; // «да, стало легче»
  bit: number; // «немного»
  still: number; // «нет, ещё накрывает»
  totalMinutes: number; // сколько минут продержался
  triggers: Record<string, number>; // частые триггеры
  distractions: Record<string, number>; // какое отвлечение чаще помогало
  streakDays: number; // серия дней
  lastPauseDay: string | null; // YYYY-MM-DD
  weekStartISO: string;
}
