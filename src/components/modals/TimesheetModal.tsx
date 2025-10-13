'use client';

import { useState, useEffect } from 'react';
import { X, Plus, Save, Send, AlertCircle, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/dateUtils';
import ProjectEntry from '../timesheet/ProjectEntry';
import CalendarImportModal from './CalendarImportModal';


interface TimesheetModalProps {
  selectedCell: { userId: number; date: Date };
  projects: any[];
  timesheets: any;
  currentUser: any;
  onClose: () => void;
  onSave: (key: string, entries: any[]) => void;
  onSubmit?: (userId: string, date: string) => void;
}

export default function TimesheetModal({
  selectedCell,
  projects,
  timesheets,
  currentUser,
  onClose,
  onSave,
  onSubmit
}: TimesheetModalProps) {
  //

  const key = `${selectedCell.userId}-${formatDate(selectedCell.date)}`;
  const timesheet = timesheets[key];
  const status = timesheet?.status || 'draft';
  const reviewComment = timesheet?.reviewComment || '';

  const [currentEntries, setCurrentEntries] = useState(timesheet?.entries || []);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const [showCalendarImport, setShowCalendarImport] = useState(false);

  const isEditable = status === 'draft' || status === 'submitted';
  const canSubmit = status === 'draft' && currentEntries?.some((e: any) => e.hours.some((h: number) => h > 0));

  //

  const addProjectEntry = () => {
    const newEntry = {
      projectId: projects[0]._id,
      projectName: projects[0].name,
      subtypes: projects[0].subtypes,
      hours: new Array(projects[0].subtypes.length).fill(0)
    };
    setCurrentEntries([...currentEntries, newEntry]);
  };

  const handleCalendarImport = (importedEvents: any[]) => {
    setCurrentEntries([...currentEntries, ...importedEvents]);
  };

  const updateEntry = (index: number, field: string, value: any) => {
    const updated = [...currentEntries];
    if (field === 'projectId') {
      const project = projects.find(p => p._id === (value));
      debugger
      updated[index] = {
        projectId: project._id,
        projectName: project.name,
        subtypes: project.subtypes,
        hours: new Array(project.subtypes.length).fill(0)
      };
    } else if (field === 'hours') {
      updated[index].hours = value;
    }
    setCurrentEntries(updated);
  };

  const removeEntry = (index: number) => {
    setCurrentEntries(currentEntries.filter((_: any, i: number) => i !== index));
  };

  const handleSave = () => {
    const filtered = currentEntries.filter((entry: any) =>
      entry.hours.some((h: number) => h > 0)
    );
    onSave(key, filtered);
    onClose();
  };

  const handleSubmitForReview = () => {
    const filtered = currentEntries.filter((entry: any) =>
      entry.hours.some((h: number) => h > 0)
    );
    onSave(key, filtered);
    if (onSubmit) {
      onSubmit(selectedCell.userId.toString(), formatDate(selectedCell.date));
    }
    setShowSubmitConfirm(false);
    onClose();
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'submitted':
        return (
          <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
            Pending Review
          </span>
        );
      case 'approved':
        return (
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
            Draft
          </span>
        );
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Timesheet - {selectedCell.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h2>
              <div className="mt-2">{getStatusBadge()}</div>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          {!isEditable && (
            <div className="mx-6 mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">
                  This timesheet has been {status} and cannot be edited.
                </p>
                {reviewComment && (
                  <p className="text-sm text-yellow-700 mt-1">
                    <strong>Review Comment:</strong> {reviewComment}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* <div className="p-6 space-y-4"> */}
          {/*   {currentEntries.map((entry: any, index: number) => ( */}
          {/*     <ProjectEntry */}
          {/*       key={index} */}
          {/*       entry={entry} */}
          {/*       index={index} */}
          {/*       projects={projects} */}
          {/*       onUpdate={updateEntry} */}
          {/*       onRemove={removeEntry} */}
          {/*       disabled={!isEditable} */}
          {/*     /> */}
          {/*   ))} */}
          {/**/}
          {/*   {isEditable && ( */}
          {/*     <button */}
          {/*       onClick={addProjectEntry} */}
          {/*       className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-gray-600 hover:text-blue-600" */}
          {/*     > */}
          {/*       <Plus className="w-5 h-5" /> */}
          {/*       Add Another Project */}
          {/*     </button> */}
          {/*   )} */}
          {/* </div> */}

          <div className="p-6 space-y-4">
            {isEditable && (
              <button
                onClick={() => setShowCalendarImport(true)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition shadow-md"
              >
                <Calendar className="w-5 h-5" />
                Import from Google Calendar
              </button>
            )}

            {currentEntries.map((entry: any, index: number) => (
              <div key={index}>
                <ProjectEntry
                  entry={entry}
                  index={index}
                  projects={projects}
                  onUpdate={updateEntry}
                  onRemove={removeEntry}
                  disabled={!isEditable}
                />
                {entry.meetingDetails && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg text-sm">
                    <p className="font-medium text-blue-900 mb-1">
                      📅 {entry.meetingTitle}
                    </p>
                    {entry.description && (
                      <p className="text-blue-700 text-xs">{entry.description}</p>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isEditable && (
              <button
                onClick={addProjectEntry}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-gray-600 hover:text-blue-600"
              >
                <Plus className="w-5 h-5" />
                Add Manual Entry
              </button>
            )}
          </div>

          {isEditable && (
            <div className="p-6 border-t bg-gray-50 flex justify-end gap-3 sticky bottom-0">
              <button
                onClick={onClose}
                className="px-6 py-2 border rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Save className="w-4 h-4" />
                Save Draft
              </button>
              {canSubmit && (
                <button
                  onClick={() => setShowSubmitConfirm(true)}
                  className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  <Send className="w-4 h-4" />
                  Submit for Review
                </button>
              )}
            </div>
          )}

          {/* Submit Confirmation Modal */}
          {showSubmitConfirm && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                <h3 className="text-lg font-bold mb-2">Submit for Review?</h3>
                <p className="text-gray-600 mb-4">
                  Once submitted, you won't be able to edit this timesheet until it's reviewed by a supervisor.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowSubmitConfirm(false)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitForReview}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Confirm Submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showCalendarImport && (
        <CalendarImportModal
          date={selectedCell.date}
          projects={projects}
          onClose={() => setShowCalendarImport(false)}
          onImport={handleCalendarImport}
        />
      )}
    </>
  );
}

