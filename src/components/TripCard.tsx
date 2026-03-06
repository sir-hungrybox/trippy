'use client';

import { MapPin, Calendar, Sun, MoreVertical } from 'lucide-react';
import type { Trip } from '@/lib/types';
import { getGradientForTrip, getDateRangeText, getNumberOfDays } from '@/lib/utils';
import CountdownBadge from './CountdownBadge';

interface TripCardProps {
  trip: Trip;
  onTap: () => void;
  onEdit: () => void;
  onDelete: () => void;
  dimmed?: boolean;
}

export default function TripCard({
  trip,
  onTap,
  onEdit,
  onDelete,
  dimmed,
}: TripCardProps) {
  return (
    <div
      className={`relative rounded-2.5xl overflow-hidden shadow-lg touch-press cursor-pointer ${
        dimmed ? 'opacity-70' : ''
      }`}
      style={{ height: 200 }}
      onClick={onTap}
    >
      {/* Background */}
      {trip.coverImage ? (
        <img
          src={trip.coverImage}
          alt={trip.name}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: getGradientForTrip(trip.name) }}
        />
      )}

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/75" />

      {/* Top row: badge + menu */}
      <div className="absolute top-3 left-4 right-3 flex items-start justify-between">
        <CountdownBadge trip={trip} />
        <button
          onClick={(e) => {
            e.stopPropagation();
            // Toggle action menu
            const menu = e.currentTarget.nextElementSibling;
            if (menu) menu.classList.toggle('hidden');
          }}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm"
        >
          <MoreVertical size={16} className="text-white" />
        </button>
        {/* Action dropdown */}
        <div className="hidden absolute top-10 right-0 bg-white rounded-xl shadow-xl overflow-hidden z-20 min-w-[140px]">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
              (e.currentTarget.parentElement as HTMLElement).classList.add('hidden');
            }}
            className="w-full px-4 py-3 text-left text-sm font-medium text-trippy-text-primary hover:bg-gray-50 flex items-center gap-2"
          >
            Edit
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
              (e.currentTarget.parentElement as HTMLElement).classList.add('hidden');
            }}
            className="w-full px-4 py-3 text-left text-sm font-medium text-trippy-warning hover:bg-red-50 flex items-center gap-2 border-t border-gray-100"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Trip info */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-lg font-bold text-white leading-tight">
          {trip.name}
        </h3>
        <div className="flex items-center gap-1.5 mt-1">
          <MapPin size={12} className="text-white/80" />
          <span className="text-sm font-medium text-white/85">
            {trip.destination}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-1.5">
          <div className="flex items-center gap-1">
            <Calendar size={11} className="text-white/60" />
            <span className="text-xs text-white/65">
              {getDateRangeText(trip)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Sun size={11} className="text-white/60" />
            <span className="text-xs text-white/65">
              {getNumberOfDays(trip)} days
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
