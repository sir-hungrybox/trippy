'use client';

import type { Trip } from '@/lib/types';
import {
  getTripStatus,
  getDaysUntilStart,
  getCurrentDayNumber,
  getNumberOfDays,
} from '@/lib/utils';

interface CountdownBadgeProps {
  trip: Trip;
}

export default function CountdownBadge({ trip }: CountdownBadgeProps) {
  const status = getTripStatus(trip);

  let text: string;
  let bgClass: string;

  if (status === 'past') {
    text = 'Completed';
    bgClass = 'bg-gray-500/70';
  } else if (status === 'active') {
    text = `Day ${getCurrentDayNumber(trip)} of ${getNumberOfDays(trip)}`;
    bgClass = 'bg-trippy-accent';
  } else {
    const days = getDaysUntilStart(trip);
    if (days === 0) text = 'Starts today';
    else if (days === 1) text = 'Tomorrow';
    else text = `In ${days} days`;
    bgClass = 'bg-trippy-accent/90';
  }

  return (
    <span
      className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold text-white ${bgClass}`}
    >
      {text}
    </span>
  );
}
