import {
  format,
  formatDistanceToNow,
  isToday,
  isYesterday,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
  isSameMonth,
  isSameYear,
  subMonths,
  parse,
} from 'date-fns';

export function formatDate(date: Date): string {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'dd MMM yyyy');
}

export function formatTime(date: Date): string {
  return format(date, 'h:mm a');
}

export function formatDateTime(date: Date): string {
  return format(date, 'dd MMM yyyy, h:mm a');
}

export function formatMonthYear(date: Date): string {
  return format(date, 'MMMM yyyy');
}

export function formatMonthKey(date: Date): string {
  return format(date, 'yyyy-MM');
}

export function parseMonthKey(key: string): Date {
  return parse(key, 'yyyy-MM', new Date());
}

export function getRelativeTime(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true });
}

export function getMonthRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
}

export function getWeekRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, { weekStartsOn: 1 }),
    end: endOfWeek(date, { weekStartsOn: 1 }),
  };
}

export function getYearRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfYear(date),
    end: endOfYear(date),
  };
}

export function getCurrentMonthKey(): string {
  return formatMonthKey(new Date());
}

export function getPreviousMonths(count: number): string[] {
  const months: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    months.push(formatMonthKey(subMonths(new Date(), i)));
  }
  return months;
}

export function getDaysRemainingInMonth(): number {
  const now = new Date();
  const end = endOfMonth(now);
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function isCurrentMonth(date: Date): boolean {
  return isSameMonth(date, new Date());
}

export function isCurrentYear(date: Date): boolean {
  return isSameYear(date, new Date());
}

export function formatGroupDate(date: Date): string {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  if (isCurrentYear(date)) return format(date, 'EEEE, dd MMM');
  return format(date, 'dd MMM yyyy');
}

export function formatShortMonth(date: Date): string {
  return format(date, 'MMM');
}
