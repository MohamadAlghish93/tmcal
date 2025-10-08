'use client';

import { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';
import { formatDate } from '@/lib/dateUtils';
import ProjectEntry from '../timesheet/ProjectEntry';

interface TimesheetModalProps {
  selectedCell: { userId: number; date: Date };
  projects: any[];
  timesheets: any;
  onClose: () => void;
  onSave: (key: string, entries: any[]) => void;
}

export default function TimesheetModal({ 
  selectedCell, 
  projects, 
  timesheets, 
  onClose, 
  onSave 
}: TimesheetModalProps) {
  const key = `${selectedCell.userId}-${formatDate(selectedCell.date)}`;
  const [currentEntries, setCurrentEntries] = useState(timesheets[key] || []);

  const addProjectEntry = () => {
    const newEntry = {
      projectId: projects[0].id,
      projectName: projects[0].name,
      subtypes: projects[0].subtypes,
      hours: new Array(projects[0].subtypes.length).fill(0)
    };
    setCurrentEntries([...currentEntries, newEntry]);
  };

  const updateEntry = (index: number, field: string, value: any) => {
    const updated = [...currentEntries];
    if (field === 'projectId') {
      const project = projects.find(p => p.id === parseInt(value));
      updated[index] = {
        projectId: project.id,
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-800">
            Enter Timesheet - {selectedCell.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          {currentEntries.map((entry: any, index: number) => (
            <ProjectEntry
              key={index}
              entry={entry}
              index={index}
              projects={projects}
              onUpdate={updateEntry}
              onRemove={removeEntry}
            />
          ))}

          <button
            onClick={addProjectEntry}
            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-gray-600 hover:text-blue-600"
          >
            <Plus className="w-5 h-5" />
            Add Another Project
          </button>
        </div>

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
            Save Timesheet
          </button>
        </div>
      </div>
    </div>
  );
}

