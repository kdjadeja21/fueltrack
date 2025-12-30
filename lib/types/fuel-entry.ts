export interface FuelEntry {
  entryId: string;
  userId: string;
  vehicleId: string;
  date: Date;
  fuelQuantity: number;
  amountPaid: number;
  discountAmount?: number;
  pricePerUnit: number;
  odometer?: number;
  isFullTank: boolean;
  currency: string;
  notes?: string;
}

export interface FuelEntryFormData {
  vehicleId: string;
  date: Date;
  fuelQuantity: number;
  amountPaid: number;
  discountAmount?: number | null;
  odometer?: number | null;
  isFullTank: boolean;
  currency: string;
  notes?: string;
}

export interface FuelEntryWithVehicle extends FuelEntry {
  vehicleName: string;
  vehicleType: string;
}

