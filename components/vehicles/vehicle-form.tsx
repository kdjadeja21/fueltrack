"use client"

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Vehicle, VehicleFormData } from '@/lib/types/vehicle';
import { VEHICLE_TYPES, FUEL_TYPES } from '@/lib/constants/vehicle-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const vehicleSchema = z.object({
  name: z.string().min(1, 'Vehicle name is required'),
  vehicleType: z.enum(['Car', 'Bike', 'Truck']),
  fuelType: z.enum(['Petrol', 'Diesel', 'CNG', 'EV']),
  registrationNumber: z.string().optional(),
});

interface VehicleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: VehicleFormData) => Promise<void>;
  vehicle?: Vehicle | null;
  isLoading?: boolean;
}

export function VehicleForm({
  open,
  onOpenChange,
  onSubmit,
  vehicle,
  isLoading,
}: VehicleFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: vehicle
      ? {
          name: vehicle.name,
          vehicleType: vehicle.vehicleType,
          fuelType: vehicle.fuelType,
          registrationNumber: vehicle.registrationNumber || '',
        }
      : {
          name: '',
          vehicleType: 'Car',
          fuelType: 'Petrol',
          registrationNumber: '',
        },
  });

  const vehicleType = watch('vehicleType');
  const fuelType = watch('fuelType');

  // Reset form when vehicle prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (vehicle) {
        reset({
          name: vehicle.name,
          vehicleType: vehicle.vehicleType,
          fuelType: vehicle.fuelType,
          registrationNumber: vehicle.registrationNumber || '',
        });
      } else {
        reset({
          name: '',
          vehicleType: 'Car',
          fuelType: 'Petrol',
          registrationNumber: '',
        });
      }
    }
  }, [open, vehicle, reset]);

  const handleFormSubmit = async (data: VehicleFormData) => {
    try {
      await onSubmit(data);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to save vehicle', {
        description: 'Please check your input and try again',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {vehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
          </DialogTitle>
          <DialogDescription>
            {vehicle
              ? 'Update your vehicle information'
              : 'Add a new vehicle to track fuel expenses'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Vehicle Name *</Label>
            <Input
              id="name"
              placeholder="e.g., My Honda City"
              {...register('name')}
              aria-invalid={errors.name ? 'true' : 'false'}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="vehicleType">Vehicle Type *</Label>
            <Select
              value={vehicleType}
              onValueChange={(value) => setValue('vehicleType', value as any)}
            >
              <SelectTrigger id="vehicleType">
                <SelectValue placeholder="Select vehicle type" />
              </SelectTrigger>
              <SelectContent>
                {VEHICLE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.vehicleType && (
              <p className="text-sm text-destructive">
                {errors.vehicleType.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="fuelType">Fuel Type *</Label>
            <Select
              value={fuelType}
              onValueChange={(value) => setValue('fuelType', value as any)}
            >
              <SelectTrigger id="fuelType">
                <SelectValue placeholder="Select fuel type" />
              </SelectTrigger>
              <SelectContent>
                {FUEL_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.fuelType && (
              <p className="text-sm text-destructive">
                {errors.fuelType.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="registrationNumber">Registration Number</Label>
            <Input
              id="registrationNumber"
              placeholder="e.g., MH-01-AB-1234"
              {...register('registrationNumber')}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : vehicle ? 'Update' : 'Add Vehicle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

