'use client';

import { X } from 'lucide-react';

interface ProjectEntryProps {
  entry: any;
  index: number;
  projects: any[];
  onUpdate: (index: number, field: string, value: any) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
}

export default function ProjectEntry({
  entry,
  index,
  projects,
  onUpdate,
  onRemove,
  disabled = false
}: ProjectEntryProps) {
  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex justify-between items-center mb-3">
        <select
          value={entry.projectId}
          onChange={(e) => onUpdate(index, 'projectId', e.target.value)}
          className="px-3 py-2 border rounded-lg font-medium disabled:bg-gray-200 disabled:cursor-not-allowed"
          disabled={disabled}
        >
          {projects.map(p => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        {!disabled && (
          <button
            onClick={() => onRemove(index)}
            className="text-red-600 hover:text-red-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {entry.subtypes.map((subtype: string, subIdx: number) => (
          <div key={subIdx}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {subtype}
            </label>
            <input
              type="number"
              min="0"
              max="24"
              step="0.5"
              value={entry.hours[subIdx]}
              onChange={(e) => {
                const newHours = [...entry.hours];
                newHours[subIdx] = parseFloat(e.target.value) || 0;
                onUpdate(index, 'hours', newHours);
              }}
              className="w-full px-3 py-2 border rounded-lg disabled:bg-gray-200 disabled:cursor-not-allowed"
              placeholder="0"
              disabled={disabled}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 text-right text-sm font-medium text-gray-600">
        Total: {entry.hours.reduce((a: number, b: number) => a + b, 0)}h
      </div>
    </div>
  );
}
