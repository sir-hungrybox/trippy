'use client';

import { useState, useEffect, useRef } from 'react';
import { Drawer } from 'vaul';
import { ArrowRight, Image as ImageIcon, X } from 'lucide-react';
import { db } from '@/lib/db';
import { compressImage, generateTripDays, CURRENCIES } from '@/lib/utils';
import type { Trip } from '@/lib/types';

interface CreateTripSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trip?: Trip | null;
}

export default function CreateTripSheet({
  open,
  onOpenChange,
  trip,
}: CreateTripSheetProps) {
  const isEditing = !!trip;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [homeCurrency, setHomeCurrency] = useState('USD');
  const [notes, setNotes] = useState('');
  const [coverImage, setCoverImage] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const canSave = name.trim() !== '' && destination.trim() !== '' && startDate && endDate;

  // Reset form when opening/closing or switching trips
  useEffect(() => {
    if (open && trip) {
      setName(trip.name);
      setDestination(trip.destination);
      setStartDate(trip.startDate.split('T')[0]);
      setEndDate(trip.endDate.split('T')[0]);
      setHomeCurrency(trip.homeCurrency);
      setNotes(trip.notes);
      setCoverImage(trip.coverImage);
    } else if (open) {
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      setName('');
      setDestination('');
      setStartDate(today.toISOString().split('T')[0]);
      setEndDate(nextWeek.toISOString().split('T')[0]);
      setHomeCurrency('USD');
      setNotes('');
      setCoverImage(undefined);
    }
  }, [open, trip]);

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setCoverImage(compressed);
    } catch {
      // Silently fail — user can retry
    }
    // Reset input so same file can be re-selected
    e.target.value = '';
  }

  async function handleSave() {
    if (!canSave || saving) return;
    setSaving(true);

    try {
      const startISO = new Date(startDate).toISOString();
      const endISO = new Date(endDate).toISOString();

      if (isEditing && trip) {
        // Update existing
        await db.trips.update(trip.id, {
          name: name.trim(),
          destination: destination.trim(),
          startDate: startISO,
          endDate: endISO,
          homeCurrency,
          notes,
          coverImage,
        });

        // Regenerate days if dates changed
        const oldStart = trip.startDate.split('T')[0];
        const oldEnd = trip.endDate.split('T')[0];
        if (oldStart !== startDate || oldEnd !== endDate) {
          await db.tripDays.where('tripId').equals(trip.id).delete();
          const days = generateTripDays(trip.id, startISO, endISO);
          await db.tripDays.bulkAdd(days);
        }
      } else {
        // Create new
        const id = crypto.randomUUID();
        await db.trips.add({
          id,
          name: name.trim(),
          destination: destination.trim(),
          startDate: startISO,
          endDate: endISO,
          homeCurrency,
          notes,
          coverImage,
          createdAt: new Date().toISOString(),
        });
        const days = generateTripDays(id, startISO, endISO);
        await db.tripDays.bulkAdd(days);
      }

      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-[20px] max-h-[92dvh] flex flex-col outline-none">
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-gray-300" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
            <Drawer.Title className="text-lg font-bold">
              {isEditing ? 'Edit Trip' : 'New Trip'}
            </Drawer.Title>
            <button
              onClick={() => onOpenChange(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100"
            >
              <X size={16} className="text-trippy-text-secondary" />
            </button>
          </div>

          {/* Scrollable Form */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {/* Trip Name */}
            <div>
              <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
                Trip Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Swiss Alps Adventure"
                className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30 transition-shadow"
              />
            </div>

            {/* Destination */}
            <div>
              <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
                Destination
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Zermatt, Switzerland"
                className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30 transition-shadow"
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (e.target.value > endDate) setEndDate(e.target.value);
                  }}
                  className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30"
                />
              </div>
            </div>

            {/* Currency */}
            <div>
              <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
                Home Currency
              </label>
              <select
                value={homeCurrency}
                onChange={(e) => setHomeCurrency(e.target.value)}
                className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30 appearance-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Cover Photo */}
            <div>
              <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
                Cover Photo
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              {coverImage ? (
                <div className="relative">
                  <img
                    src={coverImage}
                    alt="Cover"
                    className="w-full h-40 object-cover rounded-xl"
                  />
                  <button
                    onClick={() => setCoverImage(undefined)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center"
                  >
                    <X size={14} className="text-white" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-28 bg-trippy-surface rounded-xl flex flex-col items-center justify-center gap-2 touch-press"
                >
                  <ImageIcon size={24} className="text-trippy-accent" />
                  <span className="text-sm text-trippy-accent font-medium">
                    Choose a photo
                  </span>
                </button>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any notes about your trip..."
                rows={3}
                className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30 resize-none"
              />
            </div>
          </div>

          {/* Sticky Save Button */}
          <div className="px-5 py-4 border-t border-gray-100 pb-safe">
            <button
              onClick={handleSave}
              disabled={!canSave || saving}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold text-white transition-all touch-press ${
                canSave && !saving
                  ? 'bg-trippy-accent active:scale-[0.98]'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              {saving ? (
                'Saving...'
              ) : (
                <>
                  {isEditing ? 'Save Changes' : 'Create Trip'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
