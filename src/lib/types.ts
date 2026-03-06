export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string; // ISO date string
  endDate: string;
  coverImage?: string; // base64 data URL
  notes: string;
  homeCurrency: string;
  createdAt: string;
}

export interface TripDay {
  id: string;
  tripId: string;
  dayNumber: number;
  date: string;
  title: string;
  notes: string;
}

export interface Activity {
  id: string;
  dayId: string;
  title: string;
  description: string;
  startTime?: string;
  endTime?: string;
  locationType: 'attraction' | 'restaurant' | 'transport' | 'stay' | 'other';
  locationName: string;
  locationAddress: string;
  latitude?: number;
  longitude?: number;
  stayName?: string;
  stayCheckIn?: string;
  stayCheckOut?: string;
  confirmationNumber?: string;
  sortOrder: number;
}

export interface Expense {
  id: string;
  tripId: string;
  title: string;
  amount: number;
  currency: string;
  convertedAmount?: number;
  category:
    | 'flights'
    | 'stay'
    | 'food'
    | 'transport'
    | 'activities'
    | 'shopping'
    | 'insurance'
    | 'other';
  isPaid: boolean;
  paymentMethod?: string;
  dueDate?: string;
  paidDate?: string;
  notes: string;
  receiptImage?: string;
}

export interface Checklist {
  id: string;
  tripId: string;
  name: string;
  sortOrder: number;
}

export interface ChecklistItem {
  id: string;
  checklistId: string;
  title: string;
  isCompleted: boolean;
  notes: string;
  dueDate?: string;
  sortOrder: number;
}

export interface TravelDocument {
  id: string;
  tripId: string;
  name: string;
  documentType: string;
  fileData?: string;
  fileName: string;
  addedAt: string;
}

export interface PackingItem {
  id: string;
  tripId: string;
  name: string;
  category: string;
  isPacked: boolean;
  quantity: number;
}
