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
        timesheetMap[key] = {
          entries: ts.entries,
          status: ts.status,
          totalHours: ts.totalHours
        };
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

  const submitTimesheetForReview = async (userId: string, date: string) => {
    try {
      await api.submitTimesheetForReview(userId, date);

    } catch (error) {
      console.error('Failed to submit timesheet:', error);
      throw error;

    }
  }

  const saveTimesheet = async (key: string, entries: any[]) => {
    try {
      await api.saveTimesheet(key, entries);

      // const key = `${userId}-${date}`;
      setTimesheets((prev: any) => ({ ...prev, [key]: { entries } }));
    } catch (error) {
      console.error('Failed to save timesheet:', error);
      throw error;
    }
  };

  const addProject = async (name: string, subtypes: string[]) => {
    try {
      await api.createProject(name, subtypes, currentUser._id);
      await loadData();
    } catch (error) {
      console.error('Failed to create project:', error);
      throw error;
    }
  };

  const saveReview = async (timesheetId: string, supervisorId: string, reviewStatus: string, reviewComment: string) => {

    try {

      await api.saveReview(timesheetId, supervisorId, reviewStatus, reviewComment)

    } catch (error) {
      console.error('Failed to save review:', error);
      throw error;

    }

  };

  const fetchReviewTimesheets = async (supervisorId: string) => {

    try {

      let data = await api.fetchReviewTimesheets(supervisorId);

      return data

    } catch (error) {

      console.error('Failed fetch review timesheets', error);
      throw error;


    }


  }

  return {
    users,
    projects,
    timesheets,
    currentWeekStart,
    loading,
    navigateWeek,
    saveTimesheet,
    addProject,
    refreshData: loadData,
    saveReview,
    submitTimesheetForReview,
    fetchReviewTimesheets
  };
}

