"use client"

import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { VehicleList } from '@/components/vehicles/vehicle-list';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

export default function VehiclesPage() {
  return (
    <div className="min-h-screen bg-background/80">
      <Header />

      <main className="container py-6">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" size="sm" className="gap-2">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
        <ErrorBoundary>
          <VehicleList />
        </ErrorBoundary>
      </main>
    </div>
  );
}

