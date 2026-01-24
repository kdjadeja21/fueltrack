"use client"

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { FuelEntry, FuelEntryFormData } from '@/lib/types/fuel-entry';
import { Vehicle } from '@/lib/types/vehicle';
import { useAppSettings } from '@/contexts/settings-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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
import { DatePicker } from '@/components/ui/date-picker';
import { calculatePricePerUnit } from '@/lib/utils/currency-formatter';
import { toast } from 'sonner';

const fuelEntrySchema = z.object({
  vehicleId: z.string().min(1, 'Please select a vehicle'),
  date: z.date(),
  fuelQuantity: z.number().positive('Fuel quantity must be positive'),
  amountPaid: z.number().positive('Amount must be positive'),
  discountAmount: z.union([z.number().nonnegative(), z.nan(), z.undefined()]).optional().nullable().transform((val) => {
    if (val === undefined || val === null || isNaN(val as number)) return undefined;
    return val;
  }),
  odometer: z.union([z.number().positive(), z.nan(), z.undefined()]).optional().nullable().transform((val) => {
    if (val === undefined || val === null || isNaN(val as number)) return undefined;
    return val;
  }),
  isFullTank: z.boolean(),
  currency: z.string(),
  notes: z.string().optional(),
});

interface FuelEntryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: FuelEntryFormData) => Promise<void>;
  vehicles: Vehicle[];
  entry?: FuelEntry | null;
  isLoading?: boolean;
  defaultVehicleId?: string;
}

export function FuelEntryForm({
  open,
  onOpenChange,
  onSubmit,
  vehicles,
  entry,
  isLoading,
  defaultVehicleId,
}: FuelEntryFormProps) {
  const { settings } = useAppSettings();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<FuelEntryFormData>({
    resolver: zodResolver(fuelEntrySchema),
        defaultValues: entry
      ? {
          vehicleId: entry.vehicleId,
          date: entry.date,
          fuelQuantity: entry.fuelQuantity,
          amountPaid: entry.amountPaid,
          discountAmount: entry.discountAmount || undefined,
          odometer: entry.odometer,
          isFullTank: entry.isFullTank,
          currency: settings.defaultCurrency, // Always use settings currency
          notes: entry.notes || '',
        }
      : {
          vehicleId: defaultVehicleId || '',
          date: new Date(),
          fuelQuantity: 0,
          amountPaid: 0,
          discountAmount: undefined,
          odometer: undefined,
          isFullTank: true,
          currency: settings.defaultCurrency,
          notes: '',
        },
  });

  const vehicleId = watch('vehicleId');
  const isFullTank = watch('isFullTank');
  const fuelQuantity = watch('fuelQuantity');
  const amountPaid = watch('amountPaid');
  const discountAmount = watch('discountAmount');
  
  // Always use settings currency
  const currency = settings.defaultCurrency;

  // Amount paid is already after discount, so calculate original amount
  const originalAmount = amountPaid + (discountAmount || 0);
  
  // Calculate price per unit based on amount paid (final amount)
  const pricePerUnit = fuelQuantity > 0 ? calculatePricePerUnit(originalAmount, fuelQuantity) : 0;

  // Reset form when entry prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (entry) {
        reset({
          vehicleId: entry.vehicleId,
          date: entry.date,
          fuelQuantity: entry.fuelQuantity,
          amountPaid: entry.amountPaid,
          discountAmount: entry.discountAmount || undefined,
          odometer: entry.odometer,
          isFullTank: entry.isFullTank,
          currency: settings.defaultCurrency, // Always use settings currency
          notes: entry.notes || '',
        });
      } else {
        reset({
          vehicleId: defaultVehicleId || '',
          date: new Date(),
          fuelQuantity: 0,
          amountPaid: 0,
          discountAmount: undefined,
          odometer: undefined,
          isFullTank: true,
          currency: settings.defaultCurrency,
          notes: '',
        });
      }
    }
  }, [open, entry, defaultVehicleId, reset, settings.defaultCurrency]);

  const handleFormSubmit = async (data: FuelEntryFormData) => {
    try {
      // Remove undefined fields for Firestore and always use settings currency
      const cleanedData = { ...data, currency: settings.defaultCurrency };
      if (cleanedData.odometer === undefined || cleanedData.odometer === null || isNaN(cleanedData.odometer as number)) {
        delete (cleanedData as any).odometer;
      }
      if (cleanedData.discountAmount === undefined || cleanedData.discountAmount === null || isNaN(cleanedData.discountAmount as number) || cleanedData.discountAmount === 0) {
        delete (cleanedData as any).discountAmount;
      }
      if (!cleanedData.notes) {
        delete (cleanedData as any).notes;
      }
      await onSubmit(cleanedData);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to save fuel entry', {
        description: 'Please check your input and try again',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {entry ? 'Edit Fuel Entry' : 'Add Fuel Entry'}
          </DialogTitle>
          <DialogDescription>
            {entry
              ? 'Update your fuel entry details'
              : 'Record a new fuel refill for your vehicle'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vehicleId">Vehicle *</Label>
            <Select
              value={vehicleId}
              onValueChange={(value) => setValue('vehicleId', value)}
            >
              <SelectTrigger id="vehicleId">
                <SelectValue placeholder="Select vehicle" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.vehicleId} value={vehicle.vehicleId}>
                    {vehicle.name} ({vehicle.vehicleType})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.vehicleId && (
              <p className="text-sm text-destructive">{errors.vehicleId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <DatePicker
              date={watch('date')}
              onDateChange={(date) => date && setValue('date', date)}
              placeholder="Select date"
            />
            {errors.date && (
              <p className="text-sm text-destructive">{errors.date.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fuelQuantity">Fuel Quantity ({settings.fuelUnit}) *</Label>
              <Input
                id="fuelQuantity"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register('fuelQuantity', { valueAsNumber: true })}
              />
              {errors.fuelQuantity && (
                <p className="text-sm text-destructive">
                  {errors.fuelQuantity.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="amountPaid">Amount Paid *</Label>
              <Input
                id="amountPaid"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register('amountPaid', { valueAsNumber: true })}
              />
              {errors.amountPaid && (
                <p className="text-sm text-destructive">
                  {errors.amountPaid.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="discountAmount">Discount Amount</Label>
            <Input
              id="discountAmount"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register('discountAmount', { 
                setValueAs: (v) => {
                  if (v === '' || v === null || v === undefined) return undefined;
                  const num = Number(v);
                  return isNaN(num) ? undefined : num;
                }
              })}
            />
            <p className="text-xs text-muted-foreground">
              Discount received (if any)
            </p>
          </div>

          {(discountAmount && discountAmount > 0) && (
            <div className="rounded-md bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 p-3">
              <p className="text-sm text-green-900 dark:text-green-100">
                Original Amount: <span className="font-semibold">
                  {originalAmount.toFixed(2)} {currency}
                </span>
                <span className="text-xs ml-2 text-green-700 dark:text-green-300">
                  (Saved: {discountAmount.toFixed(2)} {currency})
                </span>
              </p>
            </div>
          )}

          {pricePerUnit > 0 && (
            <div className="rounded-md bg-muted p-3">
              <p className="text-sm text-muted-foreground">
                Price per unit: <span className="font-semibold text-foreground">
                  {pricePerUnit.toFixed(2)} {currency}/{settings.fuelUnit}
                </span>
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="odometer">Odometer Reading ({settings.distanceUnit})</Label>
            <Input
              id="odometer"
              type="number"
              step="1"
              placeholder="Optional"
              {...register('odometer', { 
                setValueAs: (v) => {
                  if (v === '' || v === null || v === undefined) return undefined;
                  const num = Number(v);
                  return isNaN(num) ? undefined : num;
                }
              })}
            />
            <p className="text-xs text-muted-foreground">
              Required for mileage calculation
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isFullTank"
              checked={isFullTank}
              onCheckedChange={(checked) => setValue('isFullTank', checked as boolean)}
            />
            <Label
              htmlFor="isFullTank"
              className="text-sm font-normal cursor-pointer"
            >
              Full tank refill
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              placeholder="Optional notes"
              {...register('notes')}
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
              {isLoading ? 'Saving...' : entry ? 'Update' : 'Add Entry'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

