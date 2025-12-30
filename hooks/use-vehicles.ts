"use client"

import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Vehicle, VehicleFormData } from '@/lib/types/vehicle';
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
import { useAuth } from '@/lib/firebase/auth-context';

export function useVehicles() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Fetch all active vehicles for the current user
  const {
    data: vehiclesData,
    loading,
    error,
  } = useFirestoreCollection<any>(COLLECTIONS.VEHICLES, 
    user ? [
      whereClause('userId', '==', user.uid),
      whereClause('isActive', '==', true),
      orderByClause('createdAt', 'desc'),
    ] : []
  );

  // Convert Firestore data to Vehicle type
  const vehicles: Vehicle[] = vehiclesData.map((v) => ({
    ...v,
    vehicleId: v.id || v.vehicleId,
    createdAt: v.createdAt ? timestampToDate(v.createdAt) : new Date(),
  }));

  // Add new vehicle
  const addVehicle = useCallback(
    async (data: VehicleFormData): Promise<string | null> => {
      if (!user) {
        toast.error('You must be logged in to add a vehicle');
        return null;
      }

      setIsLoading(true);
      try {
        const vehicleId = uuidv4();
        const vehicle = {
          vehicleId,
          userId: user.uid,
          ...data,
          isActive: true,
          createdAt: dateToTimestamp(new Date()),
        };

        await addDocument(COLLECTIONS.VEHICLES, vehicle);

        toast.success('Vehicle added successfully', {
          description: `${data.name} has been added to your vehicles`,
        });

        setIsLoading(false);
        return vehicleId;
      } catch (error) {
        console.error('Error adding vehicle:', error);
        toast.error('Failed to add vehicle', {
          description: 'Please try again later',
        });
        setIsLoading(false);
        return null;
      }
    },
    [user]
  );

  // Update vehicle
  const updateVehicle = useCallback(
    async (vehicleId: string, data: Partial<VehicleFormData>): Promise<boolean> => {
      setIsLoading(true);
      try {
        // Find the document ID
        const vehicle = vehiclesData.find(
          (v) => v.vehicleId === vehicleId || v.id === vehicleId
        );
        if (!vehicle) {
          throw new Error('Vehicle not found');
        }

        await updateDocument(COLLECTIONS.VEHICLES, vehicle.id, data);

        toast.success('Vehicle updated successfully');

        setIsLoading(false);
        return true;
      } catch (error) {
        console.error('Error updating vehicle:', error);
        toast.error('Failed to update vehicle', {
          description: 'Please try again later',
        });
        setIsLoading(false);
        return false;
      }
    },
    [vehiclesData]
  );

  // Archive vehicle (soft delete)
  const archiveVehicle = useCallback(
    async (vehicleId: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const vehicle = vehiclesData.find(
          (v) => v.vehicleId === vehicleId || v.id === vehicleId
        );
        if (!vehicle) {
          throw new Error('Vehicle not found');
        }

        await updateDocument(COLLECTIONS.VEHICLES, vehicle.id, { isActive: false });

        toast.success('Vehicle archived successfully', {
          description: 'The vehicle has been moved to archived',
        });

        setIsLoading(false);
        return true;
      } catch (error) {
        console.error('Error archiving vehicle:', error);
        toast.error('Failed to archive vehicle', {
          description: 'Please try again later',
        });
        setIsLoading(false);
        return false;
      }
    },
    [vehiclesData]
  );

  // Delete vehicle permanently
  const deleteVehicle = useCallback(
    async (vehicleId: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const vehicle = vehiclesData.find(
          (v) => v.vehicleId === vehicleId || v.id === vehicleId
        );
        if (!vehicle) {
          throw new Error('Vehicle not found');
        }

        await deleteDocument(COLLECTIONS.VEHICLES, vehicle.id);

        toast.success('Vehicle deleted successfully');

        setIsLoading(false);
        return true;
      } catch (error) {
        console.error('Error deleting vehicle:', error);
        toast.error('Failed to delete vehicle', {
          description: 'Please try again later',
        });
        setIsLoading(false);
        return false;
      }
    },
    [vehiclesData]
  );

  return {
    vehicles,
    loading: loading || isLoading,
    error,
    addVehicle,
    updateVehicle,
    archiveVehicle,
    deleteVehicle,
  };
}

