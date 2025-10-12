'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import WeekNavigation from '@/components/timesheet/WeekNavigation';
import TimesheetGrid from '@/components/timesheet/TimesheetGrid';
import TimesheetModal from '@/components/modals/TimesheetModal';
import ReportModal from '@/components/modals/ReportModal';
import ProjectModal from '@/components/modals/ProjectModal';
import { useTimesheet } from '@/hooks/useTimesheet';
import { MOCK_USERS } from '@/lib/mockData';
import { Calendar, ChevronLeft, ChevronRight, Plus, Save, X, FileText, Settings, LogOut, Clock } from 'lucide-react';
import ReviewModal from "@/components/modals/ReviewModal";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [showTimesheetModal, setShowTimesheetModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);


  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);


  // Your existing timesheet app code here
  const currentUser = {
    _id: session?.user._id,
    id: session?.user.id,
    name: session?.user.name,
    email: session?.user.email,
    role: session?.user.role
  };


  const {
    users,
    projects,
    timesheets,
    currentWeekStart,
    navigateWeek,
    saveTimesheet,
    addProject,
    saveReview,
    submitTimesheetForReview
  } = useTimesheet(currentUser);

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Clock className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  //
  const handleCellClick = (userId, date) => {
    if (currentUser?.role !== 'admin' && userId !== currentUser?._id) return;

    // let userDbId = currentUser?._id;
    setSelectedCell({ userId, date });
    setShowTimesheetModal(true);
  };
  //
  // if (!currentUser) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  //
  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        currentUser={currentUser}
        onShowReports={() => setShowReportModal(true)}
        onShowProjects={() => setShowProjectModal(true)}
        onShowReview={() => setShowReviewModal(true)}
      />

      <div className="max-w-7xl mx-auto p-6">
        <WeekNavigation
          currentWeekStart={currentWeekStart}
          onNavigate={navigateWeek}
        />

        <TimesheetGrid
          users={users}
          currentWeekStart={currentWeekStart}
          timesheets={timesheets}
          currentUser={currentUser}
          onCellClick={handleCellClick}
        />
      </div>

      {showTimesheetModal && selectedCell && (
        <TimesheetModal
          selectedCell={selectedCell}
          projects={projects}
          timesheets={timesheets}
          onClose={() => setShowTimesheetModal(false)}
          onSave={(userId, entries) => {
            saveTimesheet(userId, entries);
            setShowTimesheetModal(false);
          }}
          onSubmit={(userId, date) => {
            submitTimesheetForReview(userId, date)
          }}
        />
      )}

      {showReportModal && (
        <ReportModal
          timesheets={timesheets}
          users={users}
          projects={projects}
          onClose={() => setShowReportModal(false)}
        />
      )}

      {showProjectModal && (
        <ProjectModal
          projects={projects}
          onClose={() => setShowProjectModal(false)}
          onAddProject={(name, subtypes) => {
            addProject(name, subtypes);
            setShowProjectModal(false);
          }}
        />
      )}

      {showReviewModal && (
        <ReviewModal
          currentUser={currentUser}
          timesheets={timesheets}
          users={users}
          onReview={(timesheetId, status, comment) => {

            saveReview(timesheetId, currentUser._id, status, comment);
            setShowReviewModal(false);
          }}
          onClose={() => setShowReviewModal(false)}
        >
        </ReviewModal>
      )}
    </div>
  );
}
