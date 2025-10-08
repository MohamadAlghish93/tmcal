'use client';

import { useState } from 'react';
import { MOCK_USERS, MOCK_PROJECTS } from '@/lib/mockData';
import { getMonday } from '@/lib/dateUtils';

export function useTimesheet() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [projects, setProjects] = useState(MOCK_PROJECTS);
  const [timesheets, setTimesheets] = useState({});
  const [currentWeekStart, setCurrentWeekStart] = useState(getMonday(new Date()));

  const navigateWeek = (direction: number) => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() + (direction * 7));
    setCurrentWeekStart(newDate);
  };

  const saveTimesheet = (key: string, entries: any[]) => {
    setTimesheets(prev => ({ ...prev, [key]: entries }));
  };

  const addProject = (project: any) => {
    const newProject = {
      ...project,
      id: projects.length + 1
    };
    setProjects([...projects, newProject]);
  };

  return {
    users,
    projects,
    timesheets,
    currentWeekStart,
    navigateWeek,
    saveTimesheet,
    addProject
  };
}
