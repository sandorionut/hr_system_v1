import * as React from 'react';
import { attendanceService } from '@/services/attendance-service';
import { authService } from '@/services/auth-service';
import { useUser } from './use-user';

export function useWeeklyHours() {
  const { user } = useUser();
  const [hoursWeek, setHoursWeek] = React.useState(0);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = authService.getToken();
      if (!token) return;

      const hours = await attendanceService.getThisWeekHours(token, user?.roleName);
      setHoursWeek(hours);
    } 
    catch (error: any) {
      setError(error.message || 'Failed to fetch weekly hours');
    } 
    finally {
      setLoading(false);
    }
  }, [user?.roleName]);

  React.useEffect(() => {
    if (user !== undefined) { 
      fetchData();
    }
  }, [fetchData, user]);

  return {
    hoursWeek,
    loading,
    error,
    refetch: fetchData
  };
}