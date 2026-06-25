import { Agent, DailyEntry, DayKey, MetricKey } from './types';
import { DAYS, EMPTY_DAY } from './constants';

export function weekTotal(agent: Agent, key: MetricKey): number {
  return DAYS.reduce((sum, d) => sum + (agent.days[d.key][key] || 0), 0);
}

export function sumDay(day: DailyEntry): number {
  return day.annualPremium;
}

export function formatCurrency(n: number): string {
  if (n === 0) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export function formatNumber(n: number): string {
  return n === 0 ? '—' : n.toLocaleString();
}

export function getMondayOfWeek(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split('T')[0];
}

export function createEmptyAgent(name: string, goals: Agent['goals']): Agent {
  const days = {} as Record<DayKey, DailyEntry>;
  DAYS.forEach(d => { days[d.key] = EMPTY_DAY(); });
  return {
    id: crypto.randomUUID(),
    name,
    weekOf: getMondayOfWeek(new Date()),
    days,
    goals,
  };
}

export function getGoalColor(actual: number, goal: number | undefined): string {
  if (!goal) return '';
  if (actual >= goal) return 'text-green-700 font-semibold';
  if (actual >= goal * 0.75) return 'text-yellow-600';
  return 'text-red-500';
}

export function getGoalBg(actual: number, goal: number | undefined): string {
  if (!goal) return '';
  if (actual >= goal) return 'bg-green-50';
  if (actual >= goal * 0.75) return 'bg-yellow-50';
  return 'bg-red-50';
}

export function pct(actual: number, goal: number): number {
  if (!goal) return 0;
  return Math.min(Math.round((actual / goal) * 100), 999);
}
