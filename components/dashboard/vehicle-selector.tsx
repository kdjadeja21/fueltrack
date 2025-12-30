"use client"

import { Vehicle } from '@/lib/types/vehicle';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown } from 'lucide-react';

interface VehicleSelectorProps {
  vehicles: Vehicle[];
  selectedVehicleIds: string[];
  onToggleVehicle: (vehicleId: string) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
}

export function VehicleSelector({
  vehicles,
  selectedVehicleIds,
  onToggleVehicle,
  onSelectAll,
  onClearSelection,
}: VehicleSelectorProps) {
  const getSelectionLabel = () => {
    if (selectedVehicleIds.length === 0) {
      return 'All Vehicles';
    }
    if (selectedVehicleIds.length === 1) {
      const vehicle = vehicles.find((v) => v.vehicleId === selectedVehicleIds[0]);
      return vehicle?.name || 'Select Vehicles';
    }
    return `${selectedVehicleIds.length} Vehicles`;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full sm:w-[200px]">
          {getSelectionLabel()}
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[250px]">
        <DropdownMenuLabel>Select Vehicles</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            onClearSelection();
          }}
        >
          <Checkbox
            checked={selectedVehicleIds.length === 0}
            className="mr-2"
          />
          All Vehicles
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {vehicles.map((vehicle) => (
          <DropdownMenuItem
            key={vehicle.vehicleId}
            onClick={(e) => {
              e.preventDefault();
              onToggleVehicle(vehicle.vehicleId);
            }}
          >
            <Checkbox
              checked={selectedVehicleIds.includes(vehicle.vehicleId)}
              className="mr-2"
            />
            <div className="flex flex-col">
              <span className="font-medium">{vehicle.name}</span>
              <span className="text-xs text-muted-foreground">
                {vehicle.vehicleType} • {vehicle.fuelType}
              </span>
            </div>
          </DropdownMenuItem>
        ))}

        {vehicles.length === 0 && (
          <div className="px-2 py-4 text-center text-sm text-muted-foreground">
            No vehicles available
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

