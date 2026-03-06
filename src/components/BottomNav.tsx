'use client';

import { Map, Calendar, CreditCard, CheckSquare, MoreHorizontal } from 'lucide-react';

const tabs = [
  { id: 'plan', label: 'Plan', Icon: Map },
  { id: 'itinerary', label: 'Itinerary', Icon: Calendar },
  { id: 'budget', label: 'Budget', Icon: CreditCard },
  { id: 'pack', label: 'Pack', Icon: CheckSquare },
  { id: 'more', label: 'More', Icon: MoreHorizontal },
] as const;

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className="bg-white border-t border-gray-100 pb-safe"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 4px)' }}
    >
      <div className="flex items-center justify-around px-2 pt-2 pb-1">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center gap-0.5 min-w-[56px] py-1 transition-colors ${
                isActive
                  ? 'text-trippy-accent'
                  : 'text-trippy-text-secondary'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.2 : 1.5} />
              <span
                className={`text-[10px] leading-tight ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
