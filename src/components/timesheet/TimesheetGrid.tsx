'use client';

import { getWeekDays, getDayName } from '@/lib/dateUtils';
import TimesheetCell from './TimesheetCell';

interface TimesheetGridProps {
  users: any[];
  currentWeekStart: Date;
  timesheets: any;
  currentUser: any;
  onCellClick: (userId: number, date: Date) => void;
}

export default function TimesheetGrid({ 
  users, 
  currentWeekStart, 
  timesheets, 
  currentUser, 
  onCellClick 
}: TimesheetGridProps) {
  const weekDays = getWeekDays(currentWeekStart);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 border-r">Employee</th>
              {weekDays.map((day, idx) => (
                <th key={idx} className="px-4 py-3 text-center font-semibold text-gray-700 border-r min-w-32">
                  <div>{getDayName(day)}</div>
                  <div className="text-sm font-normal text-gray-500">
                    {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.filter(u => u.role === 'user').map(user => (
              <tr key={user.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium border-r">
                  <div>{user.name}</div>
                  <div className="text-sm text-gray-500">{user.email}</div>
                </td>
                {weekDays.map((day, idx) => (
                  <TimesheetCell
                    key={idx}
                    user={user}
                    day={day}
                    timesheets={timesheets}
                    currentUser={currentUser}
                    onCellClick={onCellClick}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
