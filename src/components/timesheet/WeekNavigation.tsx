'use client';

import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getWeekDays } from '@/lib/dateUtils';

interface WeekNavigationProps {
  currentWeekStart: Date;
  onNavigate: (direction: number) => void;
}

export default function WeekNavigation({ currentWeekStart, onNavigate }: WeekNavigationProps) {
  const weekDays = getWeekDays(currentWeekStart);

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex justify-between items-center">
      <button
        onClick={() => onNavigate(-1)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
      >
        <ChevronLeft className="w-5 h-5" />
        Previous Week
      </button>
      <div className="text-lg font-semibold flex items-center gap-2">
        <Calendar className="w-5 h-5 text-blue-600" />
        {weekDays[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {weekDays[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
      </div>
      <button
        onClick={() => onNavigate(1)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
      >
        Next Week
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
