// 'use client';
//
// import { Clock } from 'lucide-react';
// import { formatDate } from '@/lib/dateUtils';
//
// interface TimesheetCellProps {
//   user: any;
//   day: Date;
//   timesheets: any;
//   currentUser: any;
//   onCellClick: (userId: number, date: Date) => void;
// }
//
// export default function TimesheetCell({
//   user,
//   day,
//   timesheets,
//   currentUser,
//   onCellClick
// }: TimesheetCellProps) {
//   const key = `${user._id}-${formatDate(day)}`;
//   const entries = timesheets[key] || [];
//   const hours = entries.reduce((sum: number, entry: any) => {
//     return sum + entry.hours.reduce((s: number, h: number) => s + h, 0);
//   }, 0);
//
//   const isCurrentUser = user._id === currentUser?._id;
//   const isEditable = currentUser?.role === 'admin' || isCurrentUser;
//
//   return (
//     <td
//       onClick={() => isEditable && onCellClick(user._id, day)}
//       className={`px-4 py-3 text-center border-r ${isEditable ? 'cursor-pointer hover:bg-blue-50' : 'bg-gray-50'
//         } ${isCurrentUser ? 'bg-blue-50' : ''}`}
//     >
//       {hours > 0 ? (
//         <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full font-medium">
//           <Clock className="w-4 h-4" />
//           {hours}h
//         </div>
//       ) : (
//         <span className="text-gray-400">-</span>
//       )}
//     </td>
//   );
// }


//
'use client';

import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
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

  const key = `${user._id}-${formatDate(day)}`;

  const timesheet = timesheets[key];
  const entries = timesheet?.entries || [];
  // const entries = timesheets[key] || [];
  //
  const hours = entries.reduce((sum: number, entry: any) => {
    return sum + entry.hours.reduce((s: number, h: number) => s + h, 0);
  }, 0);

  //const key = `${user._id}-${formatDate(day)}`;
  const status = timesheet?.status || 'draft';


  //const hours = entries.reduce((sum: number, entry: any) => {
  //  return sum + entry.hours.reduce((s: number, h: number) => s + h, 0);
  //}, 0);

  const isCurrentUser = user._id === currentUser?._id;
  const isEditable = (currentUser?.role === 'admin' || currentUser?.role === 'supervisor' || isCurrentUser)
    && status !== 'approved' && status !== 'rejected';

  const getStatusBadge = () => {
    switch (status) {
      case 'submitted':
        return (
          <div className="absolute top-1 right-1">
            <AlertCircle className="w-4 h-4 text-orange-500" />
          </div>
        );
      case 'approved':
        return (
          <div className="absolute top-1 right-1">
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
        );
      case 'rejected':
        return (
          <div className="absolute top-1 right-1">
            <XCircle className="w-4 h-4 text-red-500" />
          </div>
        );
      default:
        return null;
    }
  };

  const getCellStyle = () => {
    if (status === 'approved') return 'bg-green-50';
    if (status === 'rejected') return 'bg-red-50';
    if (status === 'submitted') return 'bg-orange-50';
    if (isCurrentUser) return 'bg-blue-50';
    return '';
  };

  return (
    <td
      onClick={() => isEditable && onCellClick(user._id, day)}
      className={`px-4 py-3 text-center border-r relative ${getCellStyle()} ${isEditable ? 'cursor-pointer hover:bg-blue-50' : 'bg-gray-50'
        }`}
    >
      {getStatusBadge()}
      {hours > 0 ? (
        <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-medium ${status === 'approved' ? 'bg-green-100 text-green-800' :
          status === 'rejected' ? 'bg-red-100 text-red-800' :
            status === 'submitted' ? 'bg-orange-100 text-orange-800' :
              'bg-blue-100 text-blue-800'
          }`}>
          <Clock className="w-4 h-4" />
          {hours}h
        </div>
      ) : (
        <span className="text-gray-400">-</span>
      )}
    </td>
  );
}
