import Dexie, { type EntityTable } from 'dexie';
import type {
  Trip,
  TripDay,
  Activity,
  Expense,
  Checklist,
  ChecklistItem,
  TravelDocument,
  PackingItem,
} from './types';

const db = new Dexie('trippy') as Dexie & {
  trips: EntityTable<Trip, 'id'>;
  tripDays: EntityTable<TripDay, 'id'>;
  activities: EntityTable<Activity, 'id'>;
  expenses: EntityTable<Expense, 'id'>;
  checklists: EntityTable<Checklist, 'id'>;
  checklistItems: EntityTable<ChecklistItem, 'id'>;
  documents: EntityTable<TravelDocument, 'id'>;
  packingItems: EntityTable<PackingItem, 'id'>;
};

db.version(1).stores({
  trips: 'id, startDate, createdAt',
  tripDays: 'id, tripId, dayNumber',
  activities: 'id, dayId, sortOrder',
  expenses: 'id, tripId, category',
  checklists: 'id, tripId, sortOrder',
  checklistItems: 'id, checklistId, sortOrder',
  documents: 'id, tripId',
  packingItems: 'id, tripId, category',
});

export { db };
