/** Безопасный статус — единственное, что видит партнёр. */
export type StatusType = "green" | "yellow" | "blue" | "red" | "gray";

export interface MyStatus {
  type: StatusType;
  createdAt: string; // ISO
}

export interface PartnerState {
  connected: boolean;
  name: string | null;
  status: StatusType | null;
  statusAt: string | null;
}

export type RiskLevel = "calm" | "attention" | "high";

export interface BoundaryRule {
  key: string;
  text: string;
  enabled: boolean;
}

export type Feeling =
  | "calm"
  | "closer"
  | "joy"
  | "tired"
  | "anxious"
  | "shame"
  | "talk";

export interface ProgressStats {
  pausesChosen: number; // сколько раз выбрали паузу
  autopilotAvoided: number; // не действовали на автопилоте
  boundariesRespected: number; // уважили границу партнёра
  sosCompleted: number;
  triggers: Record<string, number>; // «что под желанием» → счётчик
  helpedActions: Record<string, number>; // выбранное действие → счётчик
  weekStartISO: string;
}

export interface CombinationResult {
  title: string;
  text: string;
  actions: { label: string; to?: string; emoji?: string }[];
}
