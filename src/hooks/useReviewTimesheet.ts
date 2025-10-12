
'use client';

import { useState, useEffect } from 'react';
import * as api from '@/lib/api/client';

export function useReviewTimesheet(currentUser: any) {


  const [reviewTimesheets, setReviewTimesheets] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);


  async function loadData() {
    try {
      setLoading(true);

      const [fetchedTimesheets] = await Promise.all([
        api.fetchReviewTimesheets(currentUser._id
        )
      ]);


      setReviewTimesheets(fetchedTimesheets);

    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    reviewTimesheets
  }

}
