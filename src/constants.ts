import { DayKey, MetricMeta } from './types';

export const DAYS: { key: DayKey; label: string }[] = [
  { key: 'mon', label: 'Monday' },
  { key: 'tue', label: 'Tuesday' },
  { key: 'wed', label: 'Wednesday' },
  { key: 'thu', label: 'Thursday' },
  { key: 'fri', label: 'Friday' },
  { key: 'sat', label: 'Saturday' },
];

export const METRICS: MetricMeta[] = [
  { key: 'dials', label: 'Dials / Calls', short: 'Dials', format: 'number', goalKey: 'dials' },
  { key: 'contacts', label: 'Contacts Made', short: 'Contacts', format: 'number', goalKey: 'contacts' },
  { key: 'apptSet', label: 'Appointments Set', short: 'Appt Set', format: 'number', goalKey: 'apptSet' },
  { key: 'apptRan', label: 'Appointments Ran', short: 'Appt Ran', format: 'number', goalKey: 'apptRan' },
  { key: 'presentations', label: 'Presentations', short: 'Pres.', format: 'number', goalKey: 'presentations' },
  { key: 'apps', label: 'Applications Submitted', short: 'Apps', format: 'number', goalKey: 'apps' },
  { key: 'faceAmount', label: 'Face Amount', short: 'Face Amt', format: 'currency' },
  { key: 'annualPremium', label: 'Annual Premium', short: 'Ann. Prem.', format: 'currency', goalKey: 'annualPremium' },
  { key: 'policies', label: 'Policies Issued', short: 'Policies', format: 'number', goalKey: 'policies' },
];

export const EMPTY_DAY = (): import('./types').DailyEntry => ({
  dials: 0,
  contacts: 0,
  apptSet: 0,
  apptRan: 0,
  presentations: 0,
  apps: 0,
  faceAmount: 0,
  annualPremium: 0,
  policies: 0,
});

export const DEFAULT_GOALS = {
  dials: 50,
  contacts: 15,
  apptSet: 5,
  apptRan: 4,
  presentations: 3,
  apps: 2,
  annualPremium: 2000,
  policies: 2,
};
