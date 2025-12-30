"use client"

import { Vehicle } from '@/lib/types/vehicle';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Car, Bike, Truck, MoreVertical, Edit, Archive } from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  onEdit: (vehicle: Vehicle) => void;
  onArchive: (vehicleId: string) => void;
}

export function VehicleCard({ vehicle, onEdit, onArchive }: VehicleCardProps) {
  const getVehicleIcon = () => {
    switch (vehicle.vehicleType) {
      case 'Car':
        return <Car className="h-5 w-5" />;
      case 'Bike':
        return <Bike className="h-5 w-5" />;
      case 'Truck':
        return <Truck className="h-5 w-5" />;
      default:
        return <Car className="h-5 w-5" />;
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center space-x-2">
          {getVehicleIcon()}
          <CardTitle className="text-lg font-semibold">
            {vehicle.name}
          </CardTitle>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(vehicle)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onArchive(vehicle.vehicleId)}
              className="text-destructive"
            >
              <Archive className="mr-2 h-4 w-4" />
              Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Type:</span>
            <Badge variant="secondary">{vehicle.vehicleType}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Fuel:</span>
            <Badge variant="outline">{vehicle.fuelType}</Badge>
          </div>
          {vehicle.registrationNumber && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Reg. No:</span>
              <span className="text-sm font-medium">
                {vehicle.registrationNumber}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

