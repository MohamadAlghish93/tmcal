'use client';

import { useReviewTimesheet } from '@/hooks/useReviewTimesheet';
import { dir } from 'console';
import { CheckCircle, Clock, User, X, XCircle } from 'lucide-react';
import { useState } from 'react';

interface ReviewModalProps {
  currentUser: any,
  timesheets: any[];
  users: any[];
  onClose: () => void;
  onReview: (timesheetId: string, status: 'approved' | 'rejected', comment: string) => void;
}

export default function ReviewModal({ currentUser, timesheets, users, onClose, onReview }: ReviewModalProps) {
  const [selectedTimesheet, setSelectedTimesheet] = useState<any>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected'>('approved');


  const { loading, reviewTimesheets } = useReviewTimesheet(currentUser)

  const pendingTimesheets = Object.entries(reviewTimesheets)
    .map(([key, data]: [string, any]) => {
      // const [userId, date] = key.split('-');
      return {
        id: data._id,
        userId: data.userId,
        date: data.updatedAt,
        status: data.status,
        entries: data.entries,
        user: users.find((u: any) => u._id === (data.userId))
      };
    })
    .filter(t => t.status === 'submitted');

  const handleReview = () => {
    if (selectedTimesheet) {
      onReview(selectedTimesheet.id, reviewStatus, reviewComment);
      setSelectedTimesheet(null);
      setReviewComment('');
    }
  };

  const getTotalHours = (entries: any[]) => {
    return entries.reduce((sum, entry) => {
      return sum + entry.hours.reduce((s: number, h: number) => s + h, 0);
    }, 0);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-800">Review Timesheets</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {pendingTimesheets.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p>No timesheets pending review</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingTimesheets.map((timesheet) => (
                <div key={timesheet.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-semibold">{timesheet.user?.name}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(timesheet.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total Hours</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {getTotalHours(timesheet.entries)}h
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded p-3 mb-3">
                    <h4 className="text-sm font-semibold mb-2">Projects & Hours:</h4>
                    <div className="space-y-2">
                      {timesheet.entries.map((entry: any, idx: number) => (
                        <div key={idx} className="text-sm">
                          <span className="font-medium">{entry.projectName}:</span>
                          <div className="ml-4 grid grid-cols-2 gap-2 mt-1">
                            {entry.subtypes.map((subtype: string, subIdx: number) => (
                              entry.hours[subIdx] > 0 && (
                                <div key={subIdx} className="flex justify-between">
                                  <span className="text-gray-600">{subtype}</span>
                                  <span className="font-medium">{entry.hours[subIdx]}h</span>
                                </div>
                              )
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedTimesheet(timesheet);
                        setReviewStatus('approved');
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        setSelectedTimesheet(timesheet);
                        setReviewStatus('rejected');
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review Confirmation Modal */}
        {selectedTimesheet && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-md mx-4 w-full">
              <h3 className="text-lg font-bold mb-4">
                {reviewStatus === 'approved' ? 'Approve' : 'Reject'} Timesheet
              </h3>
              <p className="text-gray-600 mb-4">
                {selectedTimesheet.user?.name} - {new Date(selectedTimesheet.date).toLocaleDateString()}
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment (Optional)
                </label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={3}
                  placeholder="Add a comment..."
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setSelectedTimesheet(null);
                    setReviewComment('');
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReview}
                  className={`px-4 py-2 text-white rounded-lg ${reviewStatus === 'approved'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                    }`}
                >
                  Confirm {reviewStatus === 'approved' ? 'Approval' : 'Rejection'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
