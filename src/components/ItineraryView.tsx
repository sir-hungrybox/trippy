'use client';

import { useState, useRef, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Drawer } from 'vaul';
import {
  Plus,
  MapPin,
  Utensils,
  Car,
  BedDouble,
  Star,
  Clock,
  X,
  ArrowRight,
  Pencil,
  Trash2,
  Plane,
} from 'lucide-react';
import { db } from '@/lib/db';
import { format } from 'date-fns';
import type { Trip, TripDay, Activity } from '@/lib/types';

interface ItineraryViewProps {
  trip: Trip | null;
}

const TYPE_OPTIONS = [
  { value: 'attraction', label: 'Attraction', Icon: MapPin },
  { value: 'restaurant', label: 'Food', Icon: Utensils },
  { value: 'transport', label: 'Transport', Icon: Car },
  { value: 'stay', label: 'Stay', Icon: BedDouble },
  { value: 'other', label: 'Other', Icon: Star },
] as const;

function getTypeIcon(type: string) {
  switch (type) {
    case 'attraction': return MapPin;
    case 'restaurant': return Utensils;
    case 'transport': return Car;
    case 'stay': return BedDouble;
    default: return Star;
  }
}

export default function ItineraryView({ trip }: ItineraryViewProps) {
  const days = useLiveQuery(
    () => (trip ? db.tripDays.where('tripId').equals(trip.id).sortBy('dayNumber') : []),
    [trip?.id]
  );

  const [selectedDayId, setSelectedDayId] = useState<string | null>(null);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  // Auto-select first day
  useEffect(() => {
    if (days && days.length > 0 && !selectedDayId) {
      setSelectedDayId(days[0].id);
    }
  }, [days, selectedDayId]);

  // Reset when trip changes
  useEffect(() => {
    setSelectedDayId(null);
  }, [trip?.id]);

  const selectedDay = days?.find((d) => d.id === selectedDayId);
  const activities = useLiveQuery(
    () => (selectedDayId ? db.activities.where('dayId').equals(selectedDayId).sortBy('sortOrder') : []),
    [selectedDayId]
  );

  if (!trip) {
    return (
      <div className="h-full flex flex-col">
        <Header title="Itinerary" />
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          <Plane size={40} className="text-trippy-accent/40 mb-4" />
          <p className="text-trippy-text-secondary text-sm text-center">
            Select a trip from the Plan tab
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <Header title="Itinerary" subtitle={trip.name} />

      {/* Day Tabs */}
      {days && days.length > 0 && (
        <div
          ref={tabsRef}
          className="flex gap-2 px-5 pb-3 overflow-x-auto scrollbar-hide"
        >
          {days.map((day) => (
            <button
              key={day.id}
              onClick={() => setSelectedDayId(day.id)}
              className={`flex-shrink-0 flex flex-col items-center px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                day.id === selectedDayId
                  ? 'bg-trippy-accent text-white shadow-md shadow-trippy-accent/30'
                  : 'bg-trippy-surface text-trippy-text-secondary'
              }`}
            >
              <span className="font-bold text-[11px]">Day {day.dayNumber}</span>
              <span className="text-[10px] opacity-80 mt-0.5">
                {format(new Date(day.date), 'MMM d')}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Activities */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-6">
        {activities && activities.length > 0 ? (
          <div className="relative pl-6">
            {/* Timeline line */}
            <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-200" />

            {activities.map((activity, i) => {
              const Icon = getTypeIcon(activity.locationType);
              return (
                <div key={activity.id} className="relative pb-4">
                  {/* Timeline dot */}
                  <div className="absolute -left-6 top-3 w-3.5 h-3.5 rounded-full bg-trippy-accent border-2 border-white shadow-sm" />

                  <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-trippy-accent/10 flex items-center justify-center">
                          <Icon size={15} className="text-trippy-accent" />
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-trippy-text-primary">
                            {activity.title}
                          </h4>
                          {activity.startTime && (
                            <p className="text-[11px] text-trippy-text-secondary flex items-center gap-1 mt-0.5">
                              <Clock size={10} />
                              {activity.startTime}
                              {activity.endTime && ` - ${activity.endTime}`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setEditingActivity(activity)}
                          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100"
                        >
                          <Pencil size={12} className="text-trippy-text-secondary" />
                        </button>
                        <button
                          onClick={() => db.activities.delete(activity.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50"
                        >
                          <Trash2 size={12} className="text-trippy-warning" />
                        </button>
                      </div>
                    </div>
                    {activity.description && (
                      <p className="text-xs text-trippy-text-secondary mt-2 leading-relaxed">
                        {activity.description}
                      </p>
                    )}
                    {activity.locationName && (
                      <p className="text-[11px] text-trippy-text-secondary flex items-center gap-1 mt-2">
                        <MapPin size={10} />
                        {activity.locationName}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <Clock size={32} className="text-trippy-accent/30 mb-3" />
            <p className="text-sm text-trippy-text-secondary">
              No activities for {selectedDay ? `Day ${selectedDay.dayNumber}` : 'this day'}
            </p>
          </div>
        )}
      </div>

      {/* Add button */}
      {selectedDayId && (
        <div className="px-5 pb-4 pb-safe">
          <button
            onClick={() => setShowAddActivity(true)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-trippy-accent text-white text-sm font-semibold touch-press"
          >
            <Plus size={16} />
            Add Activity
          </button>
        </div>
      )}

      {/* Add/Edit Sheet */}
      <ActivitySheet
        open={showAddActivity || !!editingActivity}
        onOpenChange={(open) => {
          if (!open) { setShowAddActivity(false); setEditingActivity(null); }
        }}
        dayId={selectedDayId}
        activity={editingActivity}
        existingCount={activities?.length ?? 0}
      />
    </div>
  );
}

// --- Activity Sheet ---

function ActivitySheet({
  open,
  onOpenChange,
  dayId,
  activity,
  existingCount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dayId: string | null;
  activity: Activity | null;
  existingCount: number;
}) {
  const isEditing = !!activity;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationType, setLocationType] = useState('attraction');
  const [locationName, setLocationName] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  useEffect(() => {
    if (open && activity) {
      setTitle(activity.title);
      setDescription(activity.description);
      setLocationType(activity.locationType);
      setLocationName(activity.locationName);
      setStartTime(activity.startTime || '');
      setEndTime(activity.endTime || '');
    } else if (open) {
      setTitle('');
      setDescription('');
      setLocationType('attraction');
      setLocationName('');
      setStartTime('');
      setEndTime('');
    }
  }, [open, activity]);

  async function handleSave() {
    if (!title.trim()) return;
    if (isEditing && activity) {
      await db.activities.update(activity.id, {
        title: title.trim(),
        description,
        locationType: locationType as Activity['locationType'],
        locationName,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
      });
    } else if (dayId) {
      await db.activities.add({
        id: crypto.randomUUID(),
        dayId,
        title: title.trim(),
        description,
        locationType: locationType as Activity['locationType'],
        locationName,
        locationAddress: '',
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        sortOrder: existingCount,
      });
    }
    onOpenChange(false);
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-[20px] max-h-[85dvh] flex flex-col outline-none">
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-gray-300" />
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
            <Drawer.Title className="text-lg font-bold">
              {isEditing ? 'Edit Activity' : 'Add Activity'}
            </Drawer.Title>
            <button onClick={() => onOpenChange(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100">
              <X size={16} className="text-trippy-text-secondary" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            <Field label="Title">
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Visit the Eiffel Tower" className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30" />
            </Field>

            <Field label="Type">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {TYPE_OPTIONS.map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    onClick={() => setLocationType(value)}
                    className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      locationType === value
                        ? 'bg-trippy-accent text-white'
                        : 'bg-trippy-surface text-trippy-text-secondary'
                    }`}
                  >
                    <Icon size={13} />
                    {label}
                  </button>
                ))}
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Start Time">
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30" />
              </Field>
              <Field label="End Time">
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30" />
              </Field>
            </div>

            <Field label="Location">
              <input type="text" value={locationName} onChange={(e) => setLocationName(e.target.value)} placeholder="Location name" className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30" />
            </Field>

            <Field label="Notes">
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Any notes..." rows={3} className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30 resize-none" />
            </Field>
          </div>
          <div className="px-5 py-4 border-t border-gray-100 pb-safe">
            <button
              onClick={handleSave}
              disabled={!title.trim()}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold text-white transition-all touch-press ${
                title.trim() ? 'bg-trippy-accent' : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              {isEditing ? 'Save Changes' : 'Add Activity'}
              <ArrowRight size={16} />
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl">
      <div className="px-5 pb-3" style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)' }}>
        <h1 className="text-2xl font-bold text-trippy-text-primary">{title}</h1>
        {subtitle && <p className="text-xs text-trippy-text-secondary mt-0.5">{subtitle}</p>}
      </div>
    </header>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
