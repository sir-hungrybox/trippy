'use client';

import { useState } from 'react';
import TripsView from '@/components/TripsView';
import ItineraryView from '@/components/ItineraryView';
import BudgetView from '@/components/BudgetView';
import ChecklistsView from '@/components/ChecklistsView';
import BottomNav from '@/components/BottomNav';
import PlaceholderView from '@/components/PlaceholderView';
import type { Trip } from '@/lib/types';

export default function Home() {
  const [activeTab, setActiveTab] = useState('plan');
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const handleSelectTrip = (trip: Trip) => {
    setSelectedTrip(trip);
    setActiveTab('itinerary');
  };

  return (
    <div className="flex flex-col h-dvh bg-white">
      <main className="flex-1 overflow-hidden relative">
        <div className={`h-full ${activeTab === 'plan' ? '' : 'hidden'}`}>
          <TripsView onSelectTrip={handleSelectTrip} />
        </div>
        <div className={`h-full ${activeTab === 'itinerary' ? '' : 'hidden'}`}>
          <ItineraryView trip={selectedTrip} />
        </div>
        <div className={`h-full ${activeTab === 'budget' ? '' : 'hidden'}`}>
          <BudgetView trip={selectedTrip} />
        </div>
        <div className={`h-full ${activeTab === 'pack' ? '' : 'hidden'}`}>
          <ChecklistsView trip={selectedTrip} />
        </div>
        <div className={`h-full ${activeTab === 'more' ? '' : 'hidden'}`}>
          <PlaceholderView
            icon="more-horizontal"
            title="More"
            trip={selectedTrip}
            message="Weather, documents & more coming soon"
          />
        </div>
      </main>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
