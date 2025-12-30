import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subMonths, isWithinInterval } from 'date-fns';

export type DateRangePreset = 'today' | 'thisMonth' | 'lastMonth' | 'custom';

export interface DateRange {
  from: Date;
  to: Date;
}

/**
 * Get date range based on preset
 */
export function getDateRangeFromPreset(preset: DateRangePreset): DateRange {
  const now = new Date();

  switch (preset) {
    case 'today':
      return {
        from: startOfDay(now),
        to: endOfDay(now),
      };

    case 'thisMonth':
      return {
        from: startOfMonth(now),
        to: endOfMonth(now),
      };

    case 'lastMonth': {
      const lastMonth = subMonths(now, 1);
      return {
        from: startOfMonth(lastMonth),
        to: endOfMonth(lastMonth),
      };
    }

    default:
      return {
        from: startOfMonth(now),
        to: endOfMonth(now),
      };
  }
}

/**
 * Check if a date is within a date range
 */
export function isDateInRange(date: Date, range: DateRange): boolean {
  return isWithinInterval(date, { start: range.from, end: range.to });
}

/**
 * Format date for display
 */
export function formatDate(date: Date, formatString: string = 'dd MMM yyyy'): string {
  return format(date, formatString);
}

/**
 * Format date for input fields
 */
export function formatDateForInput(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Parse date from input field
 */
export function parseDateFromInput(dateString: string): Date {
  return new Date(dateString);
}

/**
 * Get date range label for display
 */
export function getDateRangeLabel(preset: DateRangePreset, customRange?: DateRange): string {
  switch (preset) {
    case 'today':
      return 'Today';
    case 'thisMonth':
      return 'This Month';
    case 'lastMonth':
      return 'Last Month';
    case 'custom':
      if (customRange) {
        return `${formatDate(customRange.from, 'dd MMM')} - ${formatDate(customRange.to, 'dd MMM yyyy')}`;
      }
      return 'Custom Range';
    default:
      return 'Select Range';
  }
}

