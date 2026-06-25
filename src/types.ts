export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface DailyEntry {
  dials: number;
  contacts: number;
  apptSet: number;
  apptRan: number;
  presentations: number;
  apps: number;
  faceAmount: number;
  annualPremium: number;
  policies: number;
}

export interface Agent {
  id: string;
  name: string;
  weekOf: string;
  days: Record<DayKey, DailyEntry>;
  goals: {
    dials: number;
    contacts: number;
    apptSet: number;
    apptRan: number;
    presentations: number;
    apps: number;
    annualPremium: number;
    policies: number;
  };
}

export type MetricKey = keyof DailyEntry;

export interface MetricMeta {
  key: MetricKey;
  label: string;
  short: string;
  format: 'number' | 'currency';
  goalKey?: keyof Agent['goals'];
}
