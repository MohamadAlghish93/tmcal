'use client';

import { useState } from 'react';
import { X, Plus } from 'lucide-react';

interface ProjectModalProps {
  projects: any[];
  onClose: () => void;
  onAddProject: (project: any) => void;
}

export default function ProjectModal({ projects, onClose, onAddProject }: ProjectModalProps) {
  const [newProject, setNewProject] = useState({ name: '', subtypes: '' });

  const handleAdd = () => {
    if (newProject.name && newProject.subtypes) {
      onAddProject({
        name: newProject.name,
        subtypes: newProject.subtypes.split(',').map(s => s.trim())
      });
      setNewProject({ name: '', subtypes: '' });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-800">Manage Projects</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold mb-3">Add New Project</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Project Name"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input
                type="text"
                placeholder="Subtypes (comma-separated, e.g., Support, Development, Testing)"
                value={newProject.subtypes}
                onChange={(e) => setNewProject({ ...newProject, subtypes: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <button
                onClick={handleAdd}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Add Project
              </button>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Existing Projects</h3>
            <div className="space-y-2">
              {projects.map(project => (
                <div key={project.id} className="border rounded-lg p-3">
                  <div className="font-medium text-gray-800">{project.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Subtypes: {project.subtypes.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
