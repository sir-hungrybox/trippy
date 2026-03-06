'use client';

import { Plane, ArrowRight } from 'lucide-react';

interface EmptyStateProps {
  onCreateTrip: () => void;
}

export default function EmptyState({ onCreateTrip }: EmptyStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8">
      <div className="w-20 h-20 rounded-full bg-trippy-accent/10 flex items-center justify-center mb-6">
        <Plane size={36} className="text-trippy-accent" />
      </div>
      <h2 className="text-xl font-bold text-trippy-text-primary mb-2">
        No Trips Yet
      </h2>
      <p className="text-sm text-trippy-text-secondary text-center mb-8">
        Start planning your next adventure
      </p>
      <button
        onClick={onCreateTrip}
        className="flex items-center gap-2 px-7 py-3.5 bg-trippy-accent text-white font-semibold rounded-full text-sm touch-press transition-transform"
      >
        Get Started
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
