import { FuelEntry } from '@/lib/types/fuel-entry';

export interface MileageResult {
  mileage: number;
  distance: number;
  fuelConsumed: number;
  startDate: Date;
  endDate: Date;
  startOdometer: number;
  endOdometer: number;
}

/**
 * Calculate mileage using the full-to-full tank method
 * 
 * Algorithm:
 * 1. Filter only entries with odometer readings
 * 2. Sort entries by date
 * 3. Find consecutive full-tank entries
 * 4. For each pair of full-tank entries:
 *    - Calculate distance (odometer difference)
 *    - Sum all fuel consumed between them (including partial fills)
 *    - Calculate mileage = distance / totalFuel
 * 5. Return the latest mileage calculation
 */
export function calculateMileage(entries: FuelEntry[]): MileageResult | null {
  // Filter entries with odometer readings and sort by date
  const entriesWithOdometer = entries
    .filter((entry) => entry.odometer !== undefined && entry.odometer !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (entriesWithOdometer.length < 2) {
    return null;
  }

  // Find all full-tank entries
  const fullTankEntries = entriesWithOdometer.filter((entry) => entry.isFullTank);

  if (fullTankEntries.length < 2) {
    return null;
  }

  // Calculate mileage for the most recent full-tank pair
  const latestFullTank = fullTankEntries[fullTankEntries.length - 1];
  const previousFullTank = fullTankEntries[fullTankEntries.length - 2];

  // Get all entries between these two full tanks (inclusive)
  const entriesBetween = entriesWithOdometer.filter(
    (entry) =>
      entry.date >= previousFullTank.date && entry.date <= latestFullTank.date
  );

  // Calculate total fuel consumed (sum of all entries between full tanks)
  const totalFuel = entriesBetween.reduce(
    (sum, entry) => sum + entry.fuelQuantity,
    0
  );

  // Calculate distance
  const distance = latestFullTank.odometer! - previousFullTank.odometer!;

  // Validate data
  if (distance <= 0 || totalFuel <= 0) {
    return null;
  }

  // Calculate mileage
  const mileage = distance / totalFuel;

  return {
    mileage,
    distance,
    fuelConsumed: totalFuel,
    startDate: previousFullTank.date,
    endDate: latestFullTank.date,
    startOdometer: previousFullTank.odometer!,
    endOdometer: latestFullTank.odometer!,
  };
}

/**
 * Calculate all mileage data points for charting
 */
export function calculateMileageHistory(entries: FuelEntry[]): MileageResult[] {
  const entriesWithOdometer = entries
    .filter((entry) => entry.odometer !== undefined && entry.odometer !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (entriesWithOdometer.length < 2) {
    return [];
  }

  const fullTankEntries = entriesWithOdometer.filter((entry) => entry.isFullTank);

  if (fullTankEntries.length < 2) {
    return [];
  }

  const mileageHistory: MileageResult[] = [];

  // Calculate mileage for each consecutive pair of full tanks
  for (let i = 1; i < fullTankEntries.length; i++) {
    const currentFullTank = fullTankEntries[i];
    const previousFullTank = fullTankEntries[i - 1];

    const entriesBetween = entriesWithOdometer.filter(
      (entry) =>
        entry.date >= previousFullTank.date && entry.date <= currentFullTank.date
    );

    const totalFuel = entriesBetween.reduce(
      (sum, entry) => sum + entry.fuelQuantity,
      0
    );

    const distance = currentFullTank.odometer! - previousFullTank.odometer!;

    if (distance > 0 && totalFuel > 0) {
      const mileage = distance / totalFuel;

      mileageHistory.push({
        mileage,
        distance,
        fuelConsumed: totalFuel,
        startDate: previousFullTank.date,
        endDate: currentFullTank.date,
        startOdometer: previousFullTank.odometer!,
        endOdometer: currentFullTank.odometer!,
      });
    }
  }

  return mileageHistory;
}

/**
 * Format mileage for display
 */
export function formatMileage(mileage: number | null, unit: 'km/l' | 'mpg' = 'km/l'): string {
  if (mileage === null) {
    return 'N/A';
  }

  // Convert km/l to mpg if needed
  const displayValue = unit === 'mpg' ? mileage * 2.352 : mileage;

  return `${displayValue.toFixed(2)} ${unit}`;
}

