import { APP_TIMEZONE } from './constants.js';

let nowProvider = () => new Date();

export function now() {
  return new Date(nowProvider());
}

export function setNowProvider(provider) {
  if (typeof provider !== 'function') throw new TypeError('Clock provider must be a function');
  const previousProvider = nowProvider;
  nowProvider = provider;
  return () => { nowProvider = previousProvider; };
}

// Meal dates are strings because they represent calendar days, not instants.
export function getTodayDateString(date = now()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date).replaceAll('/', '-');
}

export function getCurrentMonthString(date = now()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  return `${year}-${month}`;
}

export function getCurrentTimeInAppTimezone(date = now()) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getCutoffInstant(mealDate, cutoffTime, cutoffDaysBefore = 0) {
  const cutoffDate = addDays(mealDate, -cutoffDaysBefore);
  // Asia/Kolkata is fixed at +05:30 with no DST.
  return new Date(`${cutoffDate}T${cutoffTime}:00+05:30`);
}
