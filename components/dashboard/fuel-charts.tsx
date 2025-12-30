"use client"

import { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { FuelEntryWithVehicle } from '@/lib/types/fuel-entry';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatFuelQuantity } from '@/lib/utils/currency-formatter';
import { getCurrencySymbol } from '@/lib/constants/currency';
import { useAppSettings } from '@/contexts/settings-context';
import { format } from 'date-fns';
import { TrendingUp, DollarSign, Fuel, BarChart3, ChevronDown, ChevronUp } from 'lucide-react';

interface FuelChartsProps {
  fuelEntries: FuelEntryWithVehicle[];
  isLoading?: boolean;
}

export function FuelCharts({ fuelEntries, isLoading }: FuelChartsProps) {
  const { settings } = useAppSettings();
  const [expandedSections, setExpandedSections] = useState<{
    timeSeries: boolean;
    monthly: boolean;
    vehicles: boolean;
  }>({
    timeSeries: false, // Collapsed by default on mobile
    monthly: false,
    vehicles: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };
  // Prepare data for time series charts
  const timeSeriesData = useMemo(() => {
    if (fuelEntries.length === 0) return [];

    // Group by date and aggregate
    const grouped = fuelEntries.reduce((acc, entry) => {
      const dateKey = format(entry.date, 'yyyy-MM-dd');
      if (!acc[dateKey]) {
        acc[dateKey] = {
          date: dateKey,
          displayDate: format(entry.date, 'MMM dd'),
          totalCost: 0,
          totalFuel: 0,
          totalEntries: 0,
          avgPrice: 0,
          currency: settings.defaultCurrency,
        };
      }
      acc[dateKey].totalCost += entry.amountPaid;
      acc[dateKey].totalFuel += entry.fuelQuantity;
      acc[dateKey].totalEntries += 1;
      return acc;
    }, {} as Record<string, any>);

    // Calculate average price and sort by date
    return Object.values(grouped)
      .map((item: any) => ({
        ...item,
        avgPrice: item.totalFuel > 0 ? item.totalCost / item.totalFuel : 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [fuelEntries, settings.defaultCurrency]);

  // Prepare data for monthly spending
  const monthlyData = useMemo(() => {
    if (fuelEntries.length === 0) return [];

    const grouped = fuelEntries.reduce((acc, entry) => {
      const monthKey = format(entry.date, 'yyyy-MM');
      const monthLabel = format(entry.date, 'MMM yyyy');
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthLabel,
          totalCost: 0,
          totalFuel: 0,
          currency: settings.defaultCurrency,
        };
      }
      acc[monthKey].totalCost += entry.amountPaid;
      acc[monthKey].totalFuel += entry.fuelQuantity;
      return acc;
    }, {} as Record<string, any>);

    return Object.values(grouped).sort((a: any, b: any) => {
      const aDate = new Date(a.month);
      const bDate = new Date(b.month);
      return aDate.getTime() - bDate.getTime();
    });
  }, [fuelEntries, settings.defaultCurrency]);

  // Prepare data for vehicle comparison
  const vehicleData = useMemo(() => {
    if (fuelEntries.length === 0) return [];

    const grouped = fuelEntries.reduce((acc, entry) => {
      const vehicleKey = entry.vehicleName;
      if (!acc[vehicleKey]) {
        acc[vehicleKey] = {
          vehicle: vehicleKey,
          totalCost: 0,
          totalFuel: 0,
          entryCount: 0,
          currency: settings.defaultCurrency,
        };
      }
      acc[vehicleKey].totalCost += entry.amountPaid;
      acc[vehicleKey].totalFuel += entry.fuelQuantity;
      acc[vehicleKey].entryCount += 1;
      return acc;
    }, {} as Record<string, any>);

    return Object.values(grouped).sort(
      (a: any, b: any) => b.totalCost - a.totalCost
    );
  }, [fuelEntries, settings.defaultCurrency]);

  // Custom tooltip formatter
  const currencyFormatter = (value: any, currency?: string) => {
    if (value === undefined || value === null) return '';
    // Handle arrays (for multiple data series)
    if (Array.isArray(value)) {
      value = value[0];
    }
    const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
    if (isNaN(numValue)) return '';
    return formatCurrency(numValue, currency || settings.defaultCurrency);
  };

  const fuelFormatter = (value: any) => {
    if (value === undefined || value === null) return '';
    // Handle arrays (for multiple data series)
    if (Array.isArray(value)) {
      value = value[0];
    }
    const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
    if (isNaN(numValue)) return '';
    return formatFuelQuantity(numValue, settings.fuelUnit);
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-6 w-32 bg-muted animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-48 md:h-64 w-full bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (fuelEntries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Analytics Charts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Add fuel entries to see analytics charts
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Always use settings currency
  const currency = settings.defaultCurrency;

  return (
    <div className="space-y-4">
      {/* Time Series Charts Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5" />
              Time Series Analytics
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleSection('timeSeries')}
              className="md:hidden"
            >
              {expandedSections.timeSeries ? (
                <>
                  <ChevronUp className="h-4 w-4 mr-1" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 mr-1" />
                  Show
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className={`space-y-4 ${expandedSections.timeSeries ? 'block' : 'hidden'} md:block`}>
          <div className="grid gap-4 md:grid-cols-2">
            {/* Fuel Cost Over Time */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4" />
                  Fuel Cost Over Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="displayDate"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  tickFormatter={(value) => {
                    const symbol = getCurrencySymbol(currency);
                    return `${symbol}${(value / 1000).toFixed(0)}k`;
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => currencyFormatter(value, currency)}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalCost"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  name="Total Cost"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Fuel Quantity Over Time */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Fuel className="h-4 w-4" />
                Fuel Quantity Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="displayDate"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  tickFormatter={(value) => `${value}${settings.fuelUnit}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => fuelFormatter(value)}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalFuel"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  name={`Fuel (${settings.fuelUnit === 'L' ? 'Liters' : 'Gallons'})`}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Price Per Unit Over Time */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4" />
                Price Per Unit Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="displayDate"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  tickFormatter={(value) => {
                    const symbol = getCurrencySymbol(currency);
                    return `${symbol}${value.toFixed(0)}`;
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value) =>
                    value !== undefined && value !== null ? `${currencyFormatter(value, currency)}/${settings.fuelUnit}` : ''
                  }
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="avgPrice"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  name={`Price/${settings.fuelUnit === 'L' ? 'Liter' : 'Gallon'}`}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </CardContent>
      </Card>

      {/* Monthly Spending Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5" />
              Monthly Spending
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleSection('monthly')}
              className="md:hidden"
            >
              {expandedSections.monthly ? (
                <>
                  <ChevronUp className="h-4 w-4 mr-1" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 mr-1" />
                  Show
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className={`${expandedSections.monthly ? 'block' : 'hidden'} md:block`}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="month"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  tickFormatter={(value) => {
                    const symbol = getCurrencySymbol(currency);
                    return `${symbol}${(value / 1000).toFixed(0)}k`;
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => currencyFormatter(value, currency)}
                />
                <Legend />
                <Bar
                  dataKey="totalCost"
                  fill="hsl(var(--primary))"
                  name="Total Cost"
                  radius={[8, 8, 0, 0]}
                />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Vehicle Comparison Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5" />
              Vehicle Comparison
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleSection('vehicles')}
              className="md:hidden"
            >
              {expandedSections.vehicles ? (
                <>
                  <ChevronUp className="h-4 w-4 mr-1" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 mr-1" />
                  Show
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className={`space-y-4 ${expandedSections.vehicles ? 'block' : 'hidden'} md:block`}>
          <div className="grid gap-4 md:grid-cols-2">
            {/* Cost by Vehicle */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4" />
                  Cost by Vehicle
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={vehicleData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  type="number"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  tickFormatter={(value) => {
                    const symbol = getCurrencySymbol(currency);
                    return `${symbol}${(value / 1000).toFixed(0)}k`;
                  }}
                />
                <YAxis
                  type="category"
                  dataKey="vehicle"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => currencyFormatter(value, currency)}
                />
                <Legend />
                <Bar
                  dataKey="totalCost"
                  fill="hsl(var(--primary))"
                  name="Total Cost"
                  radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Fuel Consumption by Vehicle */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Fuel className="h-4 w-4" />
                Fuel Consumption by Vehicle
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={vehicleData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  type="number"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  tickFormatter={(value) => `${value}${settings.fuelUnit}`}
                />
                <YAxis
                  type="category"
                  dataKey="vehicle"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => fuelFormatter(value)}
                />
                <Legend />
                <Bar
                  dataKey="totalFuel"
                  fill="hsl(var(--primary))"
                  name={`Total Fuel (${settings.fuelUnit})`}
                  radius={[0, 8, 8, 0]}
                />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </CardContent>
      </Card>
    </div>
  );
}

