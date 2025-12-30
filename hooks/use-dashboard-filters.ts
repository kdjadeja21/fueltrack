"use client"

import { useState, useCallback } from 'react';
import { DateRange, DateRangePreset, getDateRangeFromPreset } from '@/lib/utils/date-utils';

export function useDashboardFilters() {
  const [selectedVehicleIds, setSelectedVehicleIds] = useState<string[]>([]);
  const [dateRangePreset, setDateRangePreset] = useState<DateRangePreset>('thisMonth');
  const [customDateRange, setCustomDateRange] = useState<DateRange | null>(null);

  // Get the active date range
  const dateRange = dateRangePreset === 'custom' && customDateRange
    ? customDateRange
    : getDateRangeFromPreset(dateRangePreset);

  // Toggle vehicle selection
  const toggleVehicle = useCallback((vehicleId: string) => {
    setSelectedVehicleIds((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      }
      return [...prev, vehicleId];
    });
  }, []);

  // Select all vehicles
  const selectAllVehicles = useCallback((vehicleIds: string[]) => {
    setSelectedVehicleIds(vehicleIds);
  }, []);

  // Clear vehicle selection
  const clearVehicleSelection = useCallback(() => {
    setSelectedVehicleIds([]);
  }, []);

  // Set date range preset
  const setDatePreset = useCallback((preset: DateRangePreset) => {
    setDateRangePreset(preset);
    if (preset !== 'custom') {
      setCustomDateRange(null);
    }
  }, []);

  // Set custom date range
  const setCustomRange = useCallback((range: DateRange) => {
    setCustomDateRange(range);
    setDateRangePreset('custom');
  }, []);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setSelectedVehicleIds([]);
    setDateRangePreset('thisMonth');
    setCustomDateRange(null);
  }, []);

  return {
    selectedVehicleIds,
    dateRange,
    dateRangePreset,
    customDateRange,
    toggleVehicle,
    selectAllVehicles,
    clearVehicleSelection,
    setDatePreset,
    setCustomRange,
    resetFilters,
  };
}

