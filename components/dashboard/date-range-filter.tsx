"use client"

import { DateRangePreset, DateRange as AppDateRange } from '@/lib/utils/date-utils';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { DateRange } from 'react-day-picker';

interface DateRangeFilterProps {
  preset: DateRangePreset;
  customRange?: AppDateRange | null;
  onPresetChange: (preset: DateRangePreset) => void;
  onCustomRangeChange: (range: AppDateRange) => void;
}

export function DateRangeFilter({
  preset,
  customRange,
  onPresetChange,
  onCustomRangeChange,
}: DateRangeFilterProps) {
  // Helper to normalize date to midnight (remove time component)
  const normalizeDate = (date: Date): Date => {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
  };

  const now = normalizeDate(new Date());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const presets = [
    {
      label: 'Today',
      value: 'today',
      getRange: () => ({ from: now, to: now }),
    },
    {
      label: 'This Month',
      value: 'thisMonth',
      getRange: () => ({ from: startOfMonth, to: endOfMonth }),
    },
    {
      label: 'Last Month',
      value: 'lastMonth',
      getRange: () => ({ from: startOfLastMonth, to: endOfLastMonth }),
    },
  ];

  const handleDateRangeChange = (range: DateRange | undefined) => {
    if (range?.from && range?.to) {
      const from = normalizeDate(range.from);
      const to = normalizeDate(range.to);
      
      // Check if the range matches any preset
      const matchingPreset = presets.find((preset) => {
        const presetRange = preset.getRange();
        return (
          presetRange.from.getTime() === from.getTime() &&
          presetRange.to.getTime() === to.getTime()
        );
      });

      if (matchingPreset) {
        onPresetChange(matchingPreset.value as DateRangePreset);
      } else {
        onPresetChange('custom');
      }
      
      onCustomRangeChange({ from, to });
    }
  };

  const currentRange: DateRange | undefined = customRange
    ? { from: normalizeDate(customRange.from), to: normalizeDate(customRange.to) }
    : { from: startOfMonth, to: endOfMonth };

  return (
    <div className="flex gap-2">
      <DateRangePicker
        dateRange={currentRange}
        onDateRangeChange={handleDateRangeChange}
        presets={presets}
        placeholder="Select date range"
      />
    </div>
  );
}

