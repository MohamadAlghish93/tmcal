'use client';

import { Clock } from 'lucide-react';
import { formatDate } from '@/lib/dateUtils';

interface TimesheetCellProps {
  user: any;
  day: Date;
  timesheets: any;
  currentUser: any;
  onCellClick: (userId: number, date: Date) => void;
}

export default function TimesheetCell({ 
  user, 
  day, 
  timesheets, 
  currentUser, 
  onCellClick 
}: TimesheetCellProps) {
  const key = `${user.id}-${formatDate(day)}`;
  const entries = timesheets[key] || [];
  const hours = entries.reduce((sum: number, entry: any) => {
    return sum + entry.hours.reduce((s: number, h: number) => s + h, 0);
  }, 0);

  const isCurrentUser = user.id === currentUser?.id;
  const isEditable = currentUser?.role === 'admin' || isCurrentUser;

  return (
    <td
      onClick={() => isEditable && onCellClick(user.id, day)}
      className={`px-4 py-3 text-center border-r ${
        isEditable ? 'cursor-pointer hover:bg-blue-50' : 'bg-gray-50'
      } ${isCurrentUser ? 'bg-blue-50' : ''}`}
    >
      {hours > 0 ? (
        <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full font-medium">
          <Clock className="w-4 h-4" />
          {hours}h
        </div>
      ) : (
        <span className="text-gray-400">-</span>
      )}
    </td>
  );
}
