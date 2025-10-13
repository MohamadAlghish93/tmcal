'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Users, FileText, Download } from 'lucide-react';

interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: string;
  end: string;
  duration: number;
  attendees?: string[];
  location?: string;
}

interface CalendarImportModalProps {
  date: Date;
  projects: any[];
  onClose: () => void;
  onImport: (events: any[]) => void;
}

export default function CalendarImportModal({
  date,
  projects,
  onClose,
  onImport
}: CalendarImportModalProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());
  const [projectMappings, setProjectMappings] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    fetchCalendarEvents();
  }, [date]);

  const fetchCalendarEvents = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `/api/calendar/events?date=${date.toISOString().split('T')[0]}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch calendar events');
      }

      const data = await response.json();
      setEvents(data.events);

      // Auto-select all events and set default project
      const eventIds = new Set(data.events.map((e: CalendarEvent) => e.id));
      setSelectedEvents(eventIds);

      // Set default project mapping
      const defaultProject = projects.find(p =>
        p.name.toLowerCase().includes('meeting') ||
        p.subtypes.some((s: string) => s.toLowerCase().includes('meeting'))
      ) || projects[0];

      const mappings: { [key: string]: number } = {};
      data.events.forEach((e: CalendarEvent) => {
        mappings[e.id] = defaultProject?._id || projects[0]?._id;
      });
      setProjectMappings(mappings);

    } catch (err: any) {
      setError(err.message || 'Failed to fetch calendar events');
    } finally {
      setLoading(false);
    }
  };

  const toggleEventSelection = (eventId: string) => {
    const newSelected = new Set(selectedEvents);
    if (newSelected.has(eventId)) {
      newSelected.delete(eventId);
    } else {
      newSelected.add(eventId);
    }
    setSelectedEvents(newSelected);
  };

  const handleProjectChange = (eventId: string, projectId: number) => {
    setProjectMappings({
      ...projectMappings,
      [eventId]: projectId
    });
  };

  const handleImport = () => {
    const eventsToImport = events
      .filter(event => selectedEvents.has(event.id))
      .map(event => {
        const project = projects.find(p => p._id === projectMappings[event.id]);

        // Find "Meeting" subtype or use first subtype
        const meetingSubtypeIndex = project?.subtypes.findIndex(
          (s: string) => s.toLowerCase().includes('meeting')
        );
        const subtypeIndex = meetingSubtypeIndex >= 0 ? meetingSubtypeIndex : 0;

        // Create hours array with meeting duration in the appropriate subtype
        const hours = new Array(project?.subtypes.length || 0).fill(0);
        hours[subtypeIndex] = event.duration;

        return {
          projectId: project.id,
          projectName: project.name,
          subtypes: project.subtypes,
          hours: hours,
          description: event.description || event.summary,
          meetingTitle: event.summary,
          meetingDetails: {
            start: event.start,
            end: event.end,
            location: event.location,
            attendees: event.attendees
          }
        };
      });

    onImport(eventsToImport);
    onClose();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Import Calendar Meetings</h2>
            <p className="text-sm text-gray-600 mt-1">
              {date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-3" />
              <p className="text-gray-600">Loading calendar events...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {!loading && !error && events.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p>No calendar events found for this day</p>
            </div>
          )}

          {!loading && events.length > 0 && (
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className={`border rounded-lg p-4 transition ${selectedEvents.has(event.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200'
                    }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedEvents.has(event.id)}
                      onChange={() => toggleEventSelection(event.id)}
                      className="mt-1 w-5 h-5 text-blue-600 rounded"
                    />

                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        {event.summary}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>
                            {formatTime(event.start)} - {formatTime(event.end)}
                            <span className="ml-2 font-medium text-blue-600">
                              ({event.duration}h)
                            </span>
                          </span>
                        </div>

                        {event.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span>{event.location}</span>
                          </div>
                        )}

                        {event.attendees && event.attendees.length > 0 && (
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            <span>{event.attendees.length} attendees</span>
                          </div>
                        )}
                      </div>

                      {event.description && (
                        <div className="bg-white rounded p-3 mb-3 border border-gray-200">
                          <div className="flex items-center gap-2 mb-1">
                            <FileText className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-700">Description:</span>
                          </div>
                          <p className="text-sm text-gray-600 whitespace-pre-wrap">
                            {event.description}
                          </p>
                        </div>
                      )}

                      {selectedEvents.has(event.id) && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Assign to Project:
                          </label>
                          <select
                            value={projectMappings[event.id]}
                            onChange={(e) => handleProjectChange(event.id, (e.target.value))}
                            className="w-full px-3 py-2 border rounded-lg"
                          >
                            {projects.map(project => (
                              <option key={project._id} value={project._id}>
                                {project.name}
                                {project.subtypes.some((s: string) => s.toLowerCase().includes('meeting')) &&
                                  ' (Has Meeting Category)'}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {!loading && events.length > 0 && (
          <div className="p-6 border-t bg-gray-50 flex justify-between items-center sticky bottom-0">
            <p className="text-sm text-gray-600">
              {selectedEvents.size} of {events.length} events selected
            </p>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 border rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={selectedEvents.size === 0}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                Import {selectedEvents.size} Meeting{selectedEvents.size !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

