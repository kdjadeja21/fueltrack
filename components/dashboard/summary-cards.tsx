"use client"

import { useMemo } from 'react';
import { FuelEntryWithVehicle } from '@/lib/types/fuel-entry';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatFuelQuantity } from '@/lib/utils/currency-formatter';
import { formatMileage } from '@/lib/utils/mileage-calculator';
import { useMileage } from '@/hooks/use-mileage';
import { useAppSettings } from '@/contexts/settings-context';
import { Fuel, DollarSign, TrendingUp, FileText, Gauge } from 'lucide-react';

interface SummaryCardsProps {
  fuelEntries: FuelEntryWithVehicle[];
  isLoading?: boolean;
}

export function SummaryCards({ fuelEntries, isLoading }: SummaryCardsProps) {
  const { latestMileage } = useMileage(fuelEntries);
  const { settings } = useAppSettings();

  const stats = useMemo(() => {
    if (fuelEntries.length === 0) {
      return {
        totalCost: 0,
        totalFuel: 0,
        avgPrice: 0,
        entryCount: 0,
        currency: settings.defaultCurrency,
      };
    }

    const totalCost = fuelEntries.reduce((sum, entry) => sum + entry.amountPaid, 0);
    const totalFuel = fuelEntries.reduce((sum, entry) => sum + entry.fuelQuantity, 0);
    const avgPrice = totalCost / totalFuel;
    // Always use settings currency
    const currency = settings.defaultCurrency;

    return {
      totalCost,
      totalFuel,
      avgPrice,
      entryCount: fuelEntries.length,
      currency,
    };
  }, [fuelEntries, settings.defaultCurrency]);

  if (isLoading) {
    return (
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-32 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Fuel Cost</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(stats.totalCost, stats.currency)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Across {stats.entryCount} {stats.entryCount === 1 ? 'entry' : 'entries'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Fuel Filled</CardTitle>
          <Fuel className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatFuelQuantity(stats.totalFuel, settings.fuelUnit)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Total {settings.fuelUnit === 'L' ? 'liters' : 'gallons'} consumed
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Fuel Price</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {stats.totalFuel > 0
              ? formatCurrency(stats.avgPrice, stats.currency)
              : '—'}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Per {settings.fuelUnit === 'L' ? 'liter' : 'gallon'} average
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Fuel Entries</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.entryCount}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Total records
          </p>
        </CardContent>
      </Card>

      <Card className="col-span-2 lg:col-span-4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Latest Mileage</CardTitle>
          <Gauge className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {latestMileage ? (
            <div>
              <div className="text-2xl font-bold">
                {formatMileage(
                  latestMileage.mileage,
                  settings.distanceUnit === 'km' && settings.fuelUnit === 'L' ? 'km/l' : 'mpg'
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {latestMileage.distance.toFixed(0)} {settings.distanceUnit} traveled using{' '}
                {formatFuelQuantity(latestMileage.fuelConsumed, settings.fuelUnit)}
              </p>
            </div>
          ) : (
            <div>
              <div className="text-lg font-medium text-muted-foreground">
                Mileage not available yet
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Add at least 2 full-tank entries with odometer readings to calculate mileage
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

