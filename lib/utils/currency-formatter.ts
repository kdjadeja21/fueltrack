import { getCurrencySymbol } from '@/lib/constants/currency';

/**
 * Format currency amount with symbol
 */
export function formatCurrency(amount: number, currencyCode: string): string {
  const symbol = getCurrencySymbol(currencyCode);
  
  // Format with 2 decimal places and thousands separator
  const formattedAmount = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${symbol}${formattedAmount}`;
}

/**
 * Format currency amount without symbol
 */
export function formatAmount(amount: number): string {
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Parse currency string to number
 */
export function parseCurrency(value: string): number {
  // Remove currency symbols and commas
  const cleaned = value.replace(/[₹$€£¥,]/g, '').trim();
  return parseFloat(cleaned) || 0;
}

/**
 * Format fuel quantity
 */
export function formatFuelQuantity(quantity: number, unit?: 'L' | 'gal'): string {
  const displayUnit = unit || 'L';
  return `${quantity.toFixed(2)} ${displayUnit}`;
}

/**
 * Format price per unit
 */
export function formatPricePerUnit(price: number, currencyCode: string, unit?: 'L' | 'gal'): string {
  const symbol = getCurrencySymbol(currencyCode);
  const displayUnit = unit || 'L';
  return `${symbol}${price.toFixed(2)}/${displayUnit}`;
}

/**
 * Calculate price per unit
 */
export function calculatePricePerUnit(amountPaid: number, fuelQuantity: number): number {
  if (fuelQuantity === 0) return 0;
  return amountPaid / fuelQuantity;
}

