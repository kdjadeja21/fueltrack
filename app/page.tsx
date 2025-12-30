"use client"

import { useState } from 'react';
import { Header } from '@/components/layout/header';
import { VehicleSelector } from '@/components/dashboard/vehicle-selector';
import { DateRangeFilter } from '@/components/dashboard/date-range-filter';
import { SummaryCards } from '@/components/dashboard/summary-cards';
import { FuelCharts } from '@/components/dashboard/fuel-charts';
import { FuelEntriesTable } from '@/components/dashboard/fuel-entries-table';
import { FuelEntryForm } from '@/components/fuel-entry/fuel-entry-form';
import { FuelEntryFAB } from '@/components/fuel-entry/fuel-entry-fab';
import { VehicleForm } from '@/components/vehicles/vehicle-form';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { useVehicles } from '@/hooks/use-vehicles';
import { useFuelEntries } from '@/hooks/use-fuel-entries';
import { useDashboardFilters } from '@/hooks/use-dashboard-filters';
import { toast } from 'sonner';
import { Plus, RefreshCw } from 'lucide-react';

export default function DashboardPage() {
  const { vehicles, loading: vehiclesLoading, addVehicle } = useVehicles();
  const {
    selectedVehicleIds,
    dateRange,
    dateRangePreset,
    customDateRange,
    toggleVehicle,
    selectAllVehicles,
    clearVehicleSelection,
    setDatePreset,
    setCustomRange,
  } = useDashboardFilters();

  const {
    fuelEntries,
    loading: entriesLoading,
    addFuelEntry,
    updateFuelEntry,
    deleteFuelEntry,
  } = useFuelEntries({
    vehicleIds: selectedVehicleIds.length > 0 ? selectedVehicleIds : undefined,
    dateRange,
  });

  const [isFuelFormOpen, setIsFuelFormOpen] = useState(false);
  const [isVehicleFormOpen, setIsVehicleFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<any>(null);

  const handleAddFuelEntry = () => {
    setEditingEntry(null);
    setIsFuelFormOpen(true);
  };

  const handleEditEntry = (entry: any) => {
    setEditingEntry(entry);
    setIsFuelFormOpen(true);
  };

  const handleFuelFormSubmit = async (data: any) => {
    try {
      if (editingEntry) {
        await updateFuelEntry(editingEntry.entryId, data);
      } else {
        await addFuelEntry(data);
      }
      setIsFuelFormOpen(false);
    } catch (error) {
      // Error handling is done in the hooks
    }
  };

  const handleAddVehicle = () => {
    setIsVehicleFormOpen(true);
  };

  const handleVehicleFormSubmit = async (data: any) => {
    try {
      await addVehicle(data);
      setIsVehicleFormOpen(false);
    } catch (error) {
      // Error handling is done in the hooks
    }
  };

  return (
    <div className="min-h-screen bg-background/80">
      <Header onAddFuelEntry={handleAddFuelEntry} onAddVehicle={handleAddVehicle} />

      <main className="container py-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Track your fuel expenses and mileage
            </p>
          </div>

          <Button onClick={handleAddFuelEntry} className="hidden md:flex">
            <Plus className="mr-2 h-4 w-4" />
            Add Fuel Entry
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <VehicleSelector
            vehicles={vehicles}
            selectedVehicleIds={selectedVehicleIds}
            onToggleVehicle={toggleVehicle}
            onSelectAll={() => selectAllVehicles(vehicles.map((v) => v.vehicleId))}
            onClearSelection={clearVehicleSelection}
          />

          <DateRangeFilter
            preset={dateRangePreset}
            customRange={customDateRange}
            onPresetChange={setDatePreset}
            onCustomRangeChange={setCustomRange}
          />

        </div>

        <Separator />

        {/* Summary Cards */}
        <ErrorBoundary>
          <SummaryCards
            fuelEntries={fuelEntries}
            isLoading={entriesLoading}
          />
        </ErrorBoundary>

        <Separator />

        {/* Analytics Charts */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-4">Analytics & Insights</h2>
          <ErrorBoundary>
            <FuelCharts
              fuelEntries={fuelEntries}
              isLoading={entriesLoading}
            />
          </ErrorBoundary>
        </div>

        <Separator />

        {/* Fuel Entries Table */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-4">Fuel Entries</h2>
          <ErrorBoundary>
            <FuelEntriesTable
              entries={fuelEntries}
              onEdit={handleEditEntry}
              onDelete={deleteFuelEntry}
              isLoading={entriesLoading}
            />
          </ErrorBoundary>
        </div>

        {/* Empty State */}
        {!entriesLoading && fuelEntries.length === 0 && vehicles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <h3 className="text-lg font-semibold mb-2">Welcome to FuelTrack!</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Get started by adding your first vehicle, then track fuel expenses and mileage.
            </p>
            <Button onClick={handleAddVehicle}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Vehicle
            </Button>
          </div>
        )}
      </main>

      {/* Floating Action Button (Mobile) */}
      <FuelEntryFAB onClick={handleAddFuelEntry} />

      {/* Forms */}
      <FuelEntryForm
        open={isFuelFormOpen}
        onOpenChange={setIsFuelFormOpen}
        onSubmit={handleFuelFormSubmit}
        vehicles={vehicles}
        entry={editingEntry}
        isLoading={entriesLoading}
      />

      <VehicleForm
        open={isVehicleFormOpen}
        onOpenChange={setIsVehicleFormOpen}
        onSubmit={handleVehicleFormSubmit}
        isLoading={vehiclesLoading}
      />
    </div>
  );
}
