export type VehicleType = 'Car' | 'Bike' | 'Truck';
export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'EV';

export interface Vehicle {
  vehicleId: string;
  userId: string;
  name: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
  registrationNumber?: string;
  isActive: boolean;
  createdAt: Date;
}

export interface VehicleFormData {
  name: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
  registrationNumber?: string;
}

