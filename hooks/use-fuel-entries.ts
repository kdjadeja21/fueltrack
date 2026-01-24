"use client"

import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { FuelEntry, FuelEntryFormData, FuelEntryWithVehicle } from '@/lib/types/fuel-entry';
import { Vehicle } from '@/lib/types/vehicle';
import {
  COLLECTIONS,
  addDocument,
  updateDocument,
  deleteDocument,
  whereClause,
  orderByClause,
  dateToTimestamp,
  timestampToDate,
} from '@/lib/firebase/firestore';
import { useFirestoreCollection } from '@/lib/firebase/hooks';
import { toast } from 'sonner';
import { calculatePricePerUnit } from '@/lib/utils/currency-formatter';
import { DateRange } from '@/lib/utils/date-utils';
import { useAuth } from '@/lib/firebase/auth-context';

interface UseFuelEntriesOptions {
  vehicleIds?: string[];
  dateRange?: DateRange;
}

export function useFuelEntries(options: UseFuelEntriesOptions = {}) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Fetch all fuel entries for the current user
  const {
    data: entriesData,
    loading,
    error,
  } = useFirestoreCollection<any>(COLLECTIONS.FUEL_ENTRIES, 
    user ? [
      whereClause('userId', '==', user.uid),
      orderByClause('date', 'desc'),
    ] : []
  );

  // Fetch vehicles for joining (also filtered by user)
  const { data: vehiclesData } = useFirestoreCollection<any>(COLLECTIONS.VEHICLES,
    user ? [whereClause('userId', '==', user.uid)] : []
  );

  // Convert Firestore data to FuelEntry type and filter
  const fuelEntries: FuelEntryWithVehicle[] = useMemo(() => {
    let entries = entriesData.map((e) => {
      const vehicle = vehiclesData.find(
        (v) => v.vehicleId === e.vehicleId || v.id === e.vehicleId
      );

      return {
        ...e,
        entryId: e.id || e.entryId,
        date: e.date ? timestampToDate(e.date) : new Date(),
        vehicleName: vehicle?.name || 'Unknown',
        vehicleType: vehicle?.vehicleType || 'Unknown',
      };
    });

    // Filter by vehicle IDs
    if (options.vehicleIds && options.vehicleIds.length > 0) {
      entries = entries.filter((e) => options.vehicleIds!.includes(e.vehicleId));
    }

    // Filter by date range
    if (options.dateRange) {
      entries = entries.filter(
        (e) =>
          e.date >= options.dateRange!.from && e.date <= options.dateRange!.to
      );
    }

    return entries;
  }, [entriesData, vehiclesData, options.vehicleIds, options.dateRange]);

  // Add new fuel entry
  const addFuelEntry = useCallback(
    async (data: FuelEntryFormData): Promise<string | null> => {
      if (!user) {
        toast.error('You must be logged in to add a fuel entry');
        return null;
      }

      setIsLoading(true);
      try {
        const entryId = uuidv4();
        const originalAmount = data.amountPaid + (data.discountAmount || 0);
        const pricePerUnit = calculatePricePerUnit(originalAmount, data.fuelQuantity);

        const entry = {
          entryId,
          userId: user.uid,
          ...data,
          pricePerUnit,
          date: dateToTimestamp(data.date),
        };

        await addDocument(COLLECTIONS.FUEL_ENTRIES, entry);

        toast.success('Fuel entry added successfully', {
          description: `${data.fuelQuantity}L added for ${new Date(data.date).toLocaleDateString()}`,
        });

        setIsLoading(false);
        return entryId;
      } catch (error) {
        console.error('Error adding fuel entry:', error);
        toast.error('Failed to add fuel entry', {
          description: 'Please try again later',
        });
        setIsLoading(false);
        return null;
      }
    },
    [user]
  );

  // Update fuel entry
  const updateFuelEntry = useCallback(
    async (
      entryId: string,
      data: Partial<FuelEntryFormData>
    ): Promise<boolean> => {
      setIsLoading(true);
      try {
        const entry = entriesData.find(
          (e) => e.entryId === entryId || e.id === entryId
        );
        if (!entry) {
          throw new Error('Fuel entry not found');
        }

        const updateData: any = { ...data };

        // Recalculate price per unit if amount or quantity changed
        if (data.amountPaid !== undefined || data.fuelQuantity !== undefined) {
          const amountPaid = data.amountPaid ?? entry.amountPaid;
          const fuelQuantity = data.fuelQuantity ?? entry.fuelQuantity;
          const originalAmount = amountPaid + (data.discountAmount || 0);
          updateData.pricePerUnit = calculatePricePerUnit(originalAmount, fuelQuantity);
        }

        // Convert date to timestamp if provided
        if (data.date) {
          updateData.date = dateToTimestamp(data.date);
        }

        await updateDocument(COLLECTIONS.FUEL_ENTRIES, entry.id, updateData);

        toast.success('Fuel entry updated successfully');

        setIsLoading(false);
        return true;
      } catch (error) {
        console.error('Error updating fuel entry:', error);
        toast.error('Failed to update fuel entry', {
          description: 'Please try again later',
        });
        setIsLoading(false);
        return false;
      }
    },
    [entriesData]
  );

  // Delete fuel entry
  const deleteFuelEntry = useCallback(
    async (entryId: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const entry = entriesData.find(
          (e) => e.entryId === entryId || e.id === entryId
        );
        if (!entry) {
          throw new Error('Fuel entry not found');
        }

        await deleteDocument(COLLECTIONS.FUEL_ENTRIES, entry.id);

        toast.success('Fuel entry deleted successfully');

        setIsLoading(false);
        return true;
      } catch (error) {
        console.error('Error deleting fuel entry:', error);
        toast.error('Failed to delete fuel entry', {
          description: 'Please try again later',
        });
        setIsLoading(false);
        return false;
      }
    },
    [entriesData]
  );

  return {
    fuelEntries,
    loading: loading || isLoading,
    error,
    addFuelEntry,
    updateFuelEntry,
    deleteFuelEntry,
  };
}

