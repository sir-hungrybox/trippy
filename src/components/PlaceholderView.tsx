'use client';

import {
  Calendar,
  CreditCard,
  CheckSquare,
  MoreHorizontal,
  Plane,
} from 'lucide-react';
import type { Trip } from '@/lib/types';

const iconMap: Record<string, typeof Calendar> = {
  calendar: Calendar,
  'credit-card': CreditCard,
  'check-square': CheckSquare,
  'more-horizontal': MoreHorizontal,
};

interface PlaceholderViewProps {
  icon: string;
  title: string;
  trip: Trip | null;
  message: string;
}

export default function PlaceholderView({
  icon,
  title,
  trip,
  message,
}: PlaceholderViewProps) {
  const Icon = iconMap[icon] || Plane;

  return (
    <div className="h-full flex flex-col">
      <header className="px-5 pt-safe">
        <div className="pt-4 pb-3">
          <h1 className="text-2xl font-bold text-trippy-text-primary">
            {title}
          </h1>
        </div>
      </header>
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <div className="w-16 h-16 rounded-full bg-trippy-accent/10 flex items-center justify-center mb-5">
          <Icon size={28} className="text-trippy-accent" />
        </div>
        {trip ? (
          <>
            <h2 className="text-lg font-bold text-trippy-text-primary mb-1">
              {trip.name}
            </h2>
            <p className="text-sm text-trippy-text-secondary text-center">
              {message}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold text-trippy-text-primary mb-1">
              No Trip Selected
            </h2>
            <p className="text-sm text-trippy-text-secondary text-center">
              Select a trip from the Plan tab
            </p>
          </>
        )}
      </div>
    </div>
  );
}
