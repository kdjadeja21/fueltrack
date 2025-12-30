"use client"

import { useState, useMemo } from 'react';
import { FuelEntryWithVehicle } from '@/lib/types/fuel-entry';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAppSettings } from '@/contexts/settings-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { formatDate } from '@/lib/utils/date-utils';
import { formatCurrency, formatFuelQuantity, formatPricePerUnit } from '@/lib/utils/currency-formatter';
import { MoreVertical, Edit, Trash2, ArrowUpDown, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface FuelEntriesTableProps {
  entries: FuelEntryWithVehicle[];
  onEdit: (entry: FuelEntryWithVehicle) => void;
  onDelete: (entryId: string) => void;
  isLoading?: boolean;
}

type SortField = 'date' | 'vehicleName' | 'fuelQuantity' | 'amountPaid' | 'pricePerUnit';
type SortOrder = 'asc' | 'desc';

export function FuelEntriesTable({
  entries,
  onEdit,
  onDelete,
  isLoading,
}: FuelEntriesTableProps) {
  const { settings } = useAppSettings();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);
  const itemsPerPage = 10;

  // Filter and sort entries
  const filteredAndSortedEntries = useMemo(() => {
    let filtered = entries.filter((entry) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        entry.vehicleName.toLowerCase().includes(searchLower) ||
        entry.notes?.toLowerCase().includes(searchLower) ||
        formatDate(entry.date, settings.dateFormat).toLowerCase().includes(searchLower)
      );
    });

    // Sort
    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'date') {
        aValue = a.date.getTime();
        bValue = b.date.getTime();
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [entries, searchTerm, sortField, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedEntries.length / itemsPerPage);
  const paginatedEntries = filteredAndSortedEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleDelete = (entryId: string) => {
    setEntryToDelete(entryId);
  };

  const confirmDelete = () => {
    if (entryToDelete) {
      onDelete(entryToDelete);
      setEntryToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-full bg-muted animate-pulse rounded" />
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 w-full bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    );
  }

  // Mobile card view
  const MobileView = () => (
    <div className="space-y-4 md:hidden">
      {paginatedEntries.map((entry) => (
        <Card key={entry.entryId}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold">{entry.vehicleName}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatDate(entry.date, settings.dateFormat)}
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(entry)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleDelete(entry.entryId)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Fuel:</span>
                <p className="font-medium">{formatFuelQuantity(entry.fuelQuantity, settings.fuelUnit)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Amount:</span>
                <p className="font-medium">{formatCurrency(entry.amountPaid, settings.defaultCurrency)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Price/Unit:</span>
                <p className="font-medium">
                  {formatPricePerUnit(entry.pricePerUnit, settings.defaultCurrency, settings.fuelUnit)}
                </p>
              </div>
              {entry.odometer && (
                <div>
                  <span className="text-muted-foreground">Odometer:</span>
                  <p className="font-medium">{entry.odometer} {settings.distanceUnit}</p>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Badge variant={entry.isFullTank ? 'default' : 'secondary'}>
                {entry.isFullTank ? 'Full Tank' : 'Partial'}
              </Badge>
              {entry.notes && (
                <span className="text-xs text-muted-foreground truncate">
                  {entry.notes}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search entries..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-8"
          />
        </div>
      </div>

      {filteredAndSortedEntries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">No fuel entries found</p>
        </div>
      ) : (
        <>
          <MobileView />

          {/* Desktop table view */}
          <div className="hidden md:block rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort('date')}
                      className="-ml-3"
                    >
                      Date
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort('vehicleName')}
                      className="-ml-3"
                    >
                      Vehicle
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort('fuelQuantity')}
                      className="-ml-3"
                    >
                      Fuel ({settings.fuelUnit})
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort('amountPaid')}
                      className="-ml-3"
                    >
                      Amount
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort('pricePerUnit')}
                      className="-ml-3"
                    >
                      Price/Unit
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>Odometer</TableHead>
                  <TableHead>Full Tank</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedEntries.map((entry) => (
                  <TableRow key={entry.entryId}>
                    <TableCell>{formatDate(entry.date, settings.dateFormat)}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{entry.vehicleName}</div>
                        <div className="text-xs text-muted-foreground">
                          {entry.vehicleType}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{formatFuelQuantity(entry.fuelQuantity, settings.fuelUnit)}</TableCell>
                    <TableCell>
                      {formatCurrency(entry.amountPaid, settings.defaultCurrency)}
                    </TableCell>
                    <TableCell>
                      {formatPricePerUnit(entry.pricePerUnit, settings.defaultCurrency, settings.fuelUnit)}
                    </TableCell>
                    <TableCell>
                      {entry.odometer ? `${entry.odometer} ${settings.distanceUnit}` : '—'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={entry.isFullTank ? 'default' : 'secondary'}>
                        {entry.isFullTank ? 'Yes' : 'No'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEdit(entry)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(entry.entryId)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredAndSortedEntries.length)} of{' '}
                {filteredAndSortedEntries.length} entries
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <AlertDialog open={!!entryToDelete} onOpenChange={(open) => !open && setEntryToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Fuel Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this fuel entry? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

