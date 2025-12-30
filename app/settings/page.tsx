"use client"

import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useAppSettings } from '@/contexts/settings-context';
import { CURRENCIES } from '@/lib/constants/currency';
import { toast } from 'sonner';
import { Home } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSettings } = useAppSettings();

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to default?')) {
      updateSettings({
        defaultCurrency: 'INR',
        dateFormat: 'dd MMM yyyy',
        distanceUnit: 'km',
        fuelUnit: 'L',
      });
      toast.success('Settings Reset', {
        description: 'All settings have been reset to default values',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background/80">
      <Header />

      <main className="container py-6 max-w-2xl">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" size="sm" className="gap-2">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground">
              Manage your app preferences and defaults
            </p>
          </div>

          <Separator />

          <Card>
            <CardHeader>
              <CardTitle>Currency Settings</CardTitle>
              <CardDescription>
                Set your default currency for fuel entries
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Default Currency</Label>
                <Select
                  value={settings.defaultCurrency}
                  onValueChange={(value) => {
                    updateSettings({ defaultCurrency: value });
                    toast.success('Currency updated', {
                      description: `Default currency set to ${CURRENCIES.find(c => c.code === value)?.symbol} ${value}`,
                    });
                  }}
                >
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.symbol} {currency.code} - {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  This will be pre-selected when adding new fuel entries
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Display Settings</CardTitle>
              <CardDescription>
                Customize how data is displayed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dateFormat">Date Format</Label>
                <Select
                  value={settings.dateFormat}
                  onValueChange={(value: any) => {
                    updateSettings({ dateFormat: value });
                    toast.success('Date format updated');
                  }}
                >
                  <SelectTrigger id="dateFormat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dd MMM yyyy">DD MMM YYYY (29 Dec 2025)</SelectItem>
                    <SelectItem value="MM/dd/yyyy">MM/DD/YYYY (12/29/2025)</SelectItem>
                    <SelectItem value="yyyy-MM-dd">YYYY-MM-DD (2025-12-29)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="distanceUnit">Distance Unit</Label>
                <Select
                  value={settings.distanceUnit}
                  onValueChange={(value: any) => {
                    updateSettings({ distanceUnit: value });
                    toast.success('Distance unit updated', {
                      description: `Distance unit set to ${value === 'km' ? 'Kilometers' : 'Miles'}`,
                    });
                  }}
                >
                  <SelectTrigger id="distanceUnit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="km">Kilometers (km)</SelectItem>
                    <SelectItem value="miles">Miles</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fuelUnit">Fuel Unit</Label>
                <Select
                  value={settings.fuelUnit}
                  onValueChange={(value: any) => {
                    updateSettings({ fuelUnit: value });
                    toast.success('Fuel unit updated', {
                      description: `Fuel unit set to ${value === 'L' ? 'Liters' : 'Gallons'}`,
                    });
                  }}
                >
                  <SelectTrigger id="fuelUnit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L">Liters (L)</SelectItem>
                    <SelectItem value="gal">Gallons (gal)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>About FuelTrack</CardTitle>
              <CardDescription>
                Version and information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Version</span>
                <span className="text-sm font-medium">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Backend</span>
                <span className="text-sm font-medium">Firebase Firestore</span>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button variant="outline" onClick={handleReset}>
              Reset to Defaults
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

