'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, ChevronRight, MapPin, Clock } from 'lucide-react';
import { db } from '@/lib/db';
import { getTripStatus } from '@/lib/utils';
import type { Trip } from '@/lib/types';
import TripCard from './TripCard';
import CreateTripSheet from './CreateTripSheet';
import EmptyState from './EmptyState';

interface TripsViewProps {
  onSelectTrip: (trip: Trip) => void;
}

export default function TripsView({ onSelectTrip }: TripsViewProps) {
  const trips = useLiveQuery(() => db.trips.orderBy('startDate').toArray());

  const [showCreate, setShowCreate] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [showPast, setShowPast] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Trip | null>(null);

  if (!trips) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-trippy-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const active = trips.filter((t) => getTripStatus(t) === 'active');
  const upcoming = trips.filter((t) => getTripStatus(t) === 'upcoming');
  const past = trips.filter((t) => getTripStatus(t) === 'past');

  async function handleDelete(trip: Trip) {
    await db.transaction('rw', [db.trips, db.tripDays, db.activities, db.expenses, db.checklists, db.checklistItems, db.documents, db.packingItems], async () => {
      await db.tripDays.where('tripId').equals(trip.id).delete();
      await db.expenses.where('tripId').equals(trip.id).delete();
      await db.checklists.where('tripId').equals(trip.id).delete();
      await db.documents.where('tripId').equals(trip.id).delete();
      await db.packingItems.where('tripId').equals(trip.id).delete();
      await db.trips.delete(trip.id);
    });
    setDeleteConfirm(null);
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl">
        <div
          className="flex items-center justify-between px-5 pb-3"
          style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)' }}
        >
          <h1 className="text-2xl font-bold text-trippy-text-primary">
            My Trips
          </h1>
          <button
            onClick={() => setShowCreate(true)}
            className="w-9 h-9 bg-trippy-accent rounded-full flex items-center justify-center text-white touch-press shadow-md shadow-trippy-accent/30"
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>
        </div>
      </header>

      {/* Content */}
      {trips.length === 0 ? (
        <EmptyState onCreateTrip={() => setShowCreate(true)} />
      ) : (
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="px-5 pb-6 space-y-4">
            {/* Active */}
            {active.length > 0 && (
              <>
                <SectionHeader icon={<MapPin size={12} />} title="IN PROGRESS" />
                {active.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    onTap={() => onSelectTrip(trip)}
                    onEdit={() => setEditingTrip(trip)}
                    onDelete={() => setDeleteConfirm(trip)}
                  />
                ))}
              </>
            )}

            {/* Upcoming */}
            {upcoming.length > 0 && (
              <>
                <SectionHeader icon={<Clock size={12} />} title="UPCOMING" />
                {upcoming.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    onTap={() => onSelectTrip(trip)}
                    onEdit={() => setEditingTrip(trip)}
                    onDelete={() => setDeleteConfirm(trip)}
                  />
                ))}
              </>
            )}

            {/* Past */}
            {past.length > 0 && (
              <>
                <button
                  onClick={() => setShowPast(!showPast)}
                  className="w-full flex items-center justify-between pt-3"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-trippy-text-secondary uppercase tracking-wider">
                    <Clock size={12} />
                    Past Trips
                  </span>
                  <ChevronRight
                    size={14}
                    className={`text-trippy-text-secondary transition-transform duration-200 ${
                      showPast ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {showPast &&
                  past.map((trip) => (
                    <TripCard
                      key={trip.id}
                      trip={trip}
                      onTap={() => onSelectTrip(trip)}
                      onEdit={() => setEditingTrip(trip)}
                      onDelete={() => setDeleteConfirm(trip)}
                      dimmed
                    />
                  ))}
              </>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Sheet */}
      <CreateTripSheet
        open={showCreate || !!editingTrip}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreate(false);
            setEditingTrip(null);
          }
        }}
        trip={editingTrip}
      />

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-[20px] p-5 pb-safe"
            onClick={(e) => e.stopPropagation()}
            style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 20px)' }}
          >
            <h3 className="text-lg font-bold mb-2">Delete Trip</h3>
            <p className="text-sm text-trippy-text-secondary mb-5">
              Are you sure you want to delete &ldquo;{deleteConfirm.name}&rdquo;?
              This will remove all itinerary, expenses, and checklists.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 rounded-full text-sm font-semibold bg-gray-100 text-trippy-text-primary touch-press"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-3 rounded-full text-sm font-semibold bg-trippy-warning text-white touch-press"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-1.5 pt-3">
      <span className="text-trippy-text-secondary">{icon}</span>
      <span className="text-[11px] font-bold text-trippy-text-secondary uppercase tracking-wider">
        {title}
      </span>
    </div>
  );
}
