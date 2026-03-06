import {
  differenceInDays,
  format,
  isAfter,
  isBefore,
  startOfDay,
  addDays,
} from 'date-fns';
import type { Trip } from './types';

// --- Trip Status ---

export function getTripStatus(trip: Trip): 'active' | 'upcoming' | 'past' {
  const today = startOfDay(new Date());
  const start = startOfDay(new Date(trip.startDate));
  const end = startOfDay(new Date(trip.endDate));

  if (isBefore(end, today)) return 'past';
  if (isAfter(start, today)) return 'upcoming';
  return 'active';
}

export function getDaysUntilStart(trip: Trip): number {
  return Math.max(
    0,
    differenceInDays(
      startOfDay(new Date(trip.startDate)),
      startOfDay(new Date())
    )
  );
}

export function getCurrentDayNumber(trip: Trip): number {
  return (
    differenceInDays(
      startOfDay(new Date()),
      startOfDay(new Date(trip.startDate))
    ) + 1
  );
}

export function getNumberOfDays(trip: Trip): number {
  return Math.max(
    1,
    differenceInDays(
      startOfDay(new Date(trip.endDate)),
      startOfDay(new Date(trip.startDate))
    ) + 1
  );
}

export function getDateRangeText(trip: Trip): string {
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
}

// --- Generate Trip Days ---

export function generateTripDays(
  tripId: string,
  startDate: string,
  endDate: string
): { id: string; tripId: string; dayNumber: number; date: string; title: string; notes: string }[] {
  const days = [];
  let current = startOfDay(new Date(startDate));
  const end = startOfDay(new Date(endDate));
  let dayNumber = 1;

  while (current <= end) {
    days.push({
      id: crypto.randomUUID(),
      tripId,
      dayNumber,
      date: current.toISOString(),
      title: `Day ${dayNumber}`,
      notes: '',
    });
    current = addDays(current, 1);
    dayNumber++;
  }

  return days;
}

// --- Card Gradients ---

export const CARD_GRADIENTS = [
  'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
  'linear-gradient(135deg, #2c3e50, #3498db)',
  'linear-gradient(135deg, #373B44, #4286f4)',
  'linear-gradient(135deg, #0f2027, #203a43, #2c5364)',
  'linear-gradient(135deg, #1e3c72, #2a5298)',
  'linear-gradient(135deg, #141e30, #243b55)',
  'linear-gradient(135deg, #4b6cb7, #182848)',
  'linear-gradient(135deg, #2C3E50, #4CA1AF)',
];

export function getGradientForTrip(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CARD_GRADIENTS[Math.abs(hash) % CARD_GRADIENTS.length];
}

// --- Image Compression ---

export async function compressImage(
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas not supported'));
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
}

// --- Currencies ---

export const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', flag: '\u{1F1FA}\u{1F1F8}' },
  { code: 'EUR', name: 'Euro', flag: '\u{1F1EA}\u{1F1FA}' },
  { code: 'GBP', name: 'British Pound', flag: '\u{1F1EC}\u{1F1E7}' },
  { code: 'CHF', name: 'Swiss Franc', flag: '\u{1F1E8}\u{1F1ED}' },
  { code: 'INR', name: 'Indian Rupee', flag: '\u{1F1EE}\u{1F1F3}' },
  { code: 'JPY', name: 'Japanese Yen', flag: '\u{1F1EF}\u{1F1F5}' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '\u{1F1E8}\u{1F1E6}' },
  { code: 'AUD', name: 'Australian Dollar', flag: '\u{1F1E6}\u{1F1FA}' },
  { code: 'SEK', name: 'Swedish Krona', flag: '\u{1F1F8}\u{1F1EA}' },
  { code: 'NOK', name: 'Norwegian Krone', flag: '\u{1F1F3}\u{1F1F4}' },
  { code: 'DKK', name: 'Danish Krone', flag: '\u{1F1E9}\u{1F1F0}' },
  { code: 'NZD', name: 'New Zealand Dollar', flag: '\u{1F1F3}\u{1F1FF}' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '\u{1F1F8}\u{1F1EC}' },
  { code: 'HKD', name: 'Hong Kong Dollar', flag: '\u{1F1ED}\u{1F1F0}' },
  { code: 'THB', name: 'Thai Baht', flag: '\u{1F1F9}\u{1F1ED}' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '\u{1F1F2}\u{1F1FE}' },
  { code: 'KRW', name: 'Korean Won', flag: '\u{1F1F0}\u{1F1F7}' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '\u{1F1E8}\u{1F1F3}' },
  { code: 'BRL', name: 'Brazilian Real', flag: '\u{1F1E7}\u{1F1F7}' },
  { code: 'MXN', name: 'Mexican Peso', flag: '\u{1F1F2}\u{1F1FD}' },
  { code: 'ZAR', name: 'South African Rand', flag: '\u{1F1FF}\u{1F1E6}' },
  { code: 'AED', name: 'UAE Dirham', flag: '\u{1F1E6}\u{1F1EA}' },
  { code: 'SAR', name: 'Saudi Riyal', flag: '\u{1F1F8}\u{1F1E6}' },
  { code: 'TRY', name: 'Turkish Lira', flag: '\u{1F1F9}\u{1F1F7}' },
] as const;
