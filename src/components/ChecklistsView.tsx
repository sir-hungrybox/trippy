'use client';

import { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Drawer } from 'vaul';
import {
  Plus,
  ChevronLeft,
  Check,
  Trash2,
  X,
  ArrowRight,
  Plane,
  ListChecks,
} from 'lucide-react';
import { db } from '@/lib/db';
import type { Trip, Checklist, ChecklistItem } from '@/lib/types';

interface ChecklistsViewProps {
  trip: Trip | null;
}

export default function ChecklistsView({ trip }: ChecklistsViewProps) {
  const checklists = useLiveQuery(
    () => (trip ? db.checklists.where('tripId').equals(trip.id).sortBy('sortOrder') : []),
    [trip?.id]
  );

  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  // Reset when trip changes
  useEffect(() => {
    setSelectedChecklist(null);
  }, [trip?.id]);

  if (!trip) {
    return (
      <div className="h-full flex flex-col">
        <Header title="Checklists" />
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          <Plane size={40} className="text-trippy-accent/40 mb-4" />
          <p className="text-trippy-text-secondary text-sm text-center">
            Select a trip from the Plan tab
          </p>
        </div>
      </div>
    );
  }

  if (selectedChecklist) {
    return (
      <ChecklistDetailView
        checklist={selectedChecklist}
        onBack={() => setSelectedChecklist(null)}
      />
    );
  }

  const allChecklists = checklists ?? [];

  return (
    <div className="h-full flex flex-col">
      <Header title="Checklists" subtitle={trip.name} />

      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-6">
        {allChecklists.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <ListChecks size={36} className="text-trippy-accent/30 mb-3" />
            <p className="text-sm text-trippy-text-secondary">No checklists yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {allChecklists.map((cl) => (
              <ChecklistCard
                key={cl.id}
                checklist={cl}
                onTap={() => setSelectedChecklist(cl)}
                onDelete={async () => {
                  await db.checklistItems.where('checklistId').equals(cl.id).delete();
                  await db.checklists.delete(cl.id);
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="px-5 pb-4 pb-safe">
        <button
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-trippy-accent text-white text-sm font-semibold touch-press"
        >
          <Plus size={16} />
          New Checklist
        </button>
      </div>

      <AddChecklistSheet
        open={showAdd}
        onOpenChange={setShowAdd}
        tripId={trip.id}
        existingCount={allChecklists.length}
      />
    </div>
  );
}

// --- Checklist Card ---

function ChecklistCard({
  checklist,
  onTap,
  onDelete,
}: {
  checklist: Checklist;
  onTap: () => void;
  onDelete: () => void;
}) {
  const items = useLiveQuery(
    () => db.checklistItems.where('checklistId').equals(checklist.id).toArray(),
    [checklist.id]
  );

  const total = items?.length ?? 0;
  const completed = items?.filter((i) => i.isCompleted).length ?? 0;
  const progress = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div
      onClick={onTap}
      className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-gray-100 shadow-sm touch-press cursor-pointer"
    >
      {/* Progress ring */}
      <div className="relative w-12 h-12 flex-shrink-0">
        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
          <circle
            cx="18" cy="18" r="15"
            fill="none" stroke="#F0F0F0" strokeWidth="3"
          />
          <circle
            cx="18" cy="18" r="15"
            fill="none"
            stroke={progress === 100 ? '#34A853' : '#D4952B'}
            strokeWidth="3"
            strokeDasharray={`${progress * 0.942} 100`}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {progress === 100 ? (
            <Check size={14} className="text-trippy-success" />
          ) : (
            <span className="text-[10px] font-bold text-trippy-text-primary">
              {Math.round(progress)}%
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-trippy-text-primary truncate">
          {checklist.name}
        </h3>
        <p className="text-[11px] text-trippy-text-secondary mt-0.5">
          {completed}/{total} done
        </p>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50"
      >
        <Trash2 size={14} className="text-trippy-text-secondary" />
      </button>
    </div>
  );
}

// --- Checklist Detail ---

function ChecklistDetailView({
  checklist,
  onBack,
}: {
  checklist: Checklist;
  onBack: () => void;
}) {
  const items = useLiveQuery(
    () => db.checklistItems.where('checklistId').equals(checklist.id).sortBy('sortOrder'),
    [checklist.id]
  );

  const [newItemText, setNewItemText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = items ?? [];
  const unchecked = allItems.filter((i) => !i.isCompleted);
  const checked = allItems.filter((i) => i.isCompleted);

  async function addItem() {
    if (!newItemText.trim()) return;
    await db.checklistItems.add({
      id: crypto.randomUUID(),
      checklistId: checklist.id,
      title: newItemText.trim(),
      isCompleted: false,
      notes: '',
      sortOrder: allItems.length,
    });
    setNewItemText('');
    inputRef.current?.focus();
  }

  async function toggleItem(item: ChecklistItem) {
    await db.checklistItems.update(item.id, {
      isCompleted: !item.isCompleted,
    });
  }

  async function deleteItem(id: string) {
    await db.checklistItems.delete(id);
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl">
        <div
          className="flex items-center gap-3 px-5 pb-3"
          style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)' }}
        >
          <button
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100"
          >
            <ChevronLeft size={18} className="text-trippy-text-primary" />
          </button>
          <h1 className="text-xl font-bold text-trippy-text-primary truncate">
            {checklist.name}
          </h1>
        </div>
      </header>

      {/* Add item input */}
      <div className="px-5 pb-3">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addItem()}
            placeholder="Add an item..."
            className="flex-1 px-4 py-2.5 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30"
          />
          <button
            onClick={addItem}
            disabled={!newItemText.trim()}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
              newItemText.trim()
                ? 'bg-trippy-accent text-white'
                : 'bg-gray-200 text-gray-400'
            }`}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-6">
        {allItems.length === 0 ? (
          <div className="flex flex-col items-center py-12">
            <ListChecks size={28} className="text-trippy-accent/30 mb-2" />
            <p className="text-sm text-trippy-text-secondary">
              Add your first item above
            </p>
          </div>
        ) : (
          <>
            {/* Unchecked items */}
            {unchecked.map((item) => (
              <ItemRow key={item.id} item={item} onToggle={() => toggleItem(item)} onDelete={() => deleteItem(item.id)} />
            ))}

            {/* Completed section */}
            {checked.length > 0 && (
              <>
                <p className="text-[11px] font-bold text-trippy-text-secondary uppercase tracking-wider mt-4 mb-2">
                  Completed ({checked.length})
                </p>
                {checked.map((item) => (
                  <ItemRow key={item.id} item={item} onToggle={() => toggleItem(item)} onDelete={() => deleteItem(item.id)} completed />
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ItemRow({
  item,
  onToggle,
  onDelete,
  completed,
}: {
  item: ChecklistItem;
  onToggle: () => void;
  onDelete: () => void;
  completed?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 py-2.5 ${completed ? 'opacity-50' : ''}`}>
      <button
        onClick={onToggle}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
          item.isCompleted
            ? 'bg-trippy-success border-trippy-success'
            : 'border-gray-300'
        }`}
      >
        {item.isCompleted && <Check size={12} className="text-white" />}
      </button>
      <span
        className={`flex-1 text-sm ${
          completed
            ? 'line-through text-trippy-text-secondary'
            : 'text-trippy-text-primary'
        }`}
      >
        {item.title}
      </span>
      <button
        onClick={onDelete}
        className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50 flex-shrink-0"
      >
        <Trash2 size={12} className="text-trippy-text-secondary" />
      </button>
    </div>
  );
}

// --- Add Checklist Sheet ---

function AddChecklistSheet({
  open,
  onOpenChange,
  tripId,
  existingCount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tripId: string;
  existingCount: number;
}) {
  const [name, setName] = useState('');

  useEffect(() => {
    if (open) setName('');
  }, [open]);

  async function handleSave() {
    if (!name.trim()) return;
    await db.checklists.add({
      id: crypto.randomUUID(),
      tripId,
      name: name.trim(),
      sortOrder: existingCount,
    });
    onOpenChange(false);
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-[20px] flex flex-col outline-none">
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-gray-300" />
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
            <Drawer.Title className="text-lg font-bold">New Checklist</Drawer.Title>
            <button onClick={() => onOpenChange(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100">
              <X size={16} className="text-trippy-text-secondary" />
            </button>
          </div>
          <div className="px-5 py-4">
            <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="Pre-departure, Packing, Bookings..."
              className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30"
              autoFocus
            />
          </div>
          <div className="px-5 py-4 border-t border-gray-100 pb-safe">
            <button
              onClick={handleSave}
              disabled={!name.trim()}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold text-white transition-all touch-press ${
                name.trim() ? 'bg-trippy-accent' : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              Create Checklist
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
