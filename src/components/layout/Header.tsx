'use client';

import { Clock, FileText, Settings, LogOut, ClipboardCheck } from 'lucide-react';
import { signOut } from 'next-auth/react';

interface HeaderProps {
  currentUser: { name: string; role: string };
  onShowReports: () => void;
  onShowProjects: () => void;
  onShowReview?: () => void;
}

export default function Header({ currentUser, onShowReports, onShowProjects, onShowReview }: HeaderProps) {
  const handleLogout = () => {
    signOut({ callbackUrl: '/login' });
  };

  const isSupervisorOrAdmin = currentUser.role === 'admin' || currentUser.role === 'supervisor';


  return (
    <div className="bg-blue-600 text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Clock className="w-8 h-8" />
          <div>
            <h1 className="text-2xl font-bold">Timesheet Management</h1>
            <p className="text-blue-100 text-sm">Welcome, {currentUser.name}</p>
          </div>
        </div>
        <div className="flex gap-3">

          {isSupervisorOrAdmin && onShowReview && (
            <button
              onClick={onShowReview}
              className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg transition"
            >
              <FileText className="w-4 h-4" />
              Review
            </button>

          )}


          {currentUser.role === 'admin' && (
            <>
              <button
                onClick={onShowReports}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg transition"
              >
                <FileText className="w-4 h-4" />
                Reports
              </button>
              <button
                onClick={onShowProjects}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg transition"
              >
                <Settings className="w-4 h-4" />
                Projects
              </button>
            </>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
