import { createHash } from 'crypto';

export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function extractNumberFromString(str: string): number | null {
  const match = str.match(/\d+\.?\d*/);
  return match ? parseFloat(match[0]) : null;
}

export function sanitizeCategory(category: string): string {
  return category.replace(/\s+/g, '_').toLowerCase();
}

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function getTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

export function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

export function generateId(input: string): string {
  return createHash('sha256').update(input).digest('hex').substring(0, 16);
}

export function formatCurrency(amount: number, currency: string = 'KES'): string {
  return `${currency} ${amount.toFixed(2)}`;
}