'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import WeekNavigation from '@/components/timesheet/WeekNavigation';
import TimesheetGrid from '@/components/timesheet/TimesheetGrid';
import TimesheetModal from '@/components/modals/TimesheetModal';
import ReportModal from '@/components/modals/ReportModal';
import ProjectModal from '@/components/modals/ProjectModal';
import { useTimesheet } from '@/hooks/useTimesheet';
import { MOCK_USERS } from '@/lib/mockData';

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showTimesheetModal, setShowTimesheetModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);

  const {
    users,
    projects,
    timesheets,
    currentWeekStart,
    navigateWeek,
    saveTimesheet,
    addProject
  } = useTimesheet(currentUser);

  useEffect(() => {
    setCurrentUser(MOCK_USERS[3]); // Simulate login
  }, []);
  //
  const handleCellClick = (userId, date) => {
    if (currentUser?.role !== 'admin' && userId !== currentUser?.id) return;

    // let userDbId = currentUser?._id;
    setSelectedCell({ userId, date });
    setShowTimesheetModal(true);
  };
  //
  if (!currentUser) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  //
  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        currentUser={currentUser}
        onShowReports={() => setShowReportModal(true)}
        onShowProjects={() => setShowProjectModal(true)}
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

      {showProjectModal && (

        <ProjectModal

          projects={projects}
          onClose={() => setShowProjectModal(false)}
          onAddProject={addProject}

        />

      )
      }

      {showTimesheetModal && selectedCell && (
        <TimesheetModal
          selectedCell={selectedCell}
          projects={projects}
          timesheets={timesheets}
          onClose={() => setShowTimesheetModal(false)}
          onSave={saveTimesheet}
        />
      )}

      {/* {showReportModal && ( */}
      {/*   <ReportModal */}
      {/*     timesheets={timesheets} */}
      {/*     users={users} */}
      {/*     onClose={() => setShowReportModal(false)} */}
      {/*   /> */}
      {/* )} */}

      {showReportModal && (
        <ReportModal
          timesheets={timesheets}
          users={users}
          projects={projects}  // <-- Add this prop
          onClose={() => setShowReportModal(false)}
        />
      )}
    </div>
  );
}
