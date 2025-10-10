'use client';

import { useState, useEffect } from 'react';
import { getMonday, formatDate } from '@/lib/dateUtils';
import * as api from '@/lib/api/client';

export function useTimesheet(currentUser: any) {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [timesheets, setTimesheets] = useState<any>({});
  const [currentWeekStart, setCurrentWeekStart] = useState(getMonday(new Date()));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentWeekStart]);

  async function loadData() {
    try {
      setLoading(true);
      
      const [fetchedUsers, fetchedProjects, fetchedTimesheets] = await Promise.all([
        api.fetchUsers(),
        api.fetchProjects(),
        api.fetchTimesheets(
          formatDate(currentWeekStart),
          formatDate(new Date(currentWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000))
        )
      ]);
      
      setUsers(fetchedUsers);
      setProjects(fetchedProjects);
      
      const timesheetMap: any = {};
      fetchedTimesheets.forEach((ts: any) => {
        const key = `${ts.userId}-${ts.date}`;
        timesheetMap[key] = ts.entries;
      });
      setTimesheets(timesheetMap);
      
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }

  const navigateWeek = (direction: number) => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() + (direction * 7));
    setCurrentWeekStart(newDate);
  };

  const saveTimesheet = async (userId: string, date: string, entries: any[]) => {
    try {
      await api.saveTimesheet(userId, date, entries);
      
      const key = `${userId}-${date}`;
      setTimesheets((prev: any) => ({ ...prev, [key]: entries }));
    } catch (error) {
      console.error('Failed to save timesheet:', error);
      throw error;
    }
  };

  const addProject = async (name: string, subtypes: string[]) => {
    try {
      await api.createProject(name, subtypes, currentUser.id);
      await loadData();
    } catch (error) {
      console.error('Failed to create project:', error);
      throw error;
    }
  };

  return {
    users,
    projects,
    timesheets,
    currentWeekStart,
    loading,
    navigateWeek,
    saveTimesheet,
    addProject,
    refreshData: loadData
  };
}

