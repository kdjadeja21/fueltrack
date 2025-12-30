import { VehicleType, FuelType } from '@/lib/types/vehicle';

export const VEHICLE_TYPES: VehicleType[] = ['Car', 'Bike', 'Truck'];

export const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'CNG', 'EV'];

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  Car: 'Car',
  Bike: 'Bike',
  Truck: 'Truck',
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  Petrol: 'Petrol',
  Diesel: 'Diesel',
  CNG: 'CNG',
  EV: 'Electric',
};

