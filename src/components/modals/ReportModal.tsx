'use client';

import { X } from 'lucide-react';
import { generateReport } from '@/lib/reportUtils';

interface ReportModalProps {
  timesheets: any;
  users: any[];
  onClose: () => void;
}

export default function ReportModal({ timesheets, users, onClose }: ReportModalProps) {
  const report = generateReport(timesheets, users);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-800">Timesheet Reports</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {Object.entries(report).map(([projectName, data]: [string, any]) => (
            <div key={projectName} className="border rounded-lg p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center justify-between">
                {projectName}
                <span className="text-blue-600">{data.total}h total</span>
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">By Task Type</h4>
                  <div className="space-y-1">
                    {Object.entries(data.subtypes).map(([subtype, hours]: [string, any]) => (
                      <div key={subtype} className="flex justify-between text-sm">
                        <span className="text-gray-600">{subtype}</span>
                        <span className="font-medium">{hours}h</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">By User</h4>
                  <div className="space-y-1">
                    {Object.entries(data.users).map(([userName, hours]: [string, any]) => (
                      <div key={userName} className="flex justify-between text-sm">
                        <span className="text-gray-600">{userName}</span>
                        <span className="font-medium">{hours}h</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {Object.keys(report).length === 0 && (
            <div className="text-center text-gray-500 py-8">
              No timesheet data available yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
