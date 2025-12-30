"use client"

import { useMemo } from 'react';
import { FuelEntry } from '@/lib/types/fuel-entry';
import { calculateMileage, calculateMileageHistory, MileageResult } from '@/lib/utils/mileage-calculator';

export function useMileage(fuelEntries: FuelEntry[]) {
  // Calculate latest mileage
  const latestMileage = useMemo(() => {
    return calculateMileage(fuelEntries);
  }, [fuelEntries]);

  // Calculate mileage history for charting
  const mileageHistory = useMemo(() => {
    return calculateMileageHistory(fuelEntries);
  }, [fuelEntries]);

  // Check if mileage calculation is available
  const isMileageAvailable = latestMileage !== null;

  return {
    latestMileage,
    mileageHistory,
    isMileageAvailable,
  };
}

