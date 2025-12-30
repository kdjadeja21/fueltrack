"use client"

import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FuelEntryFABProps {
  onClick: () => void;
}

export function FuelEntryFAB({ onClick }: FuelEntryFABProps) {
  return (
    <Button
      onClick={onClick}
      size="lg"
      className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg md:hidden z-40"
      aria-label="Add fuel entry"
    >
      <Plus className="h-6 w-6" />
    </Button>
  );
}

