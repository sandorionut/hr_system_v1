import * as React from 'react';
import { attendanceService } from '@/services/attendance-service';
import { authService } from '@/services/auth-service';
import { useUser } from './use-user';

export function useAttendanceBreakdown() {
  const [workedDays, setWorkedDays] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);
  const { user } = useUser();

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = authService.getToken();

      if (!token) {
        setWorkedDays(0);
        return;
      }

      const days = await attendanceService.getWorkedDaysThisWeek(token, user?.roleName);
      setWorkedDays(days);
    } 
    catch (error: any) {
      setError(error.message || 'Failed to fetch worked days');
      setWorkedDays(0);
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

  const totalDays = 5; 
  const worked = Math.min(workedDays, totalDays); 
  const absent = totalDays - worked;
  const workedPct = Math.round((worked / totalDays) * 100);
  const absentPct = Math.round((absent / totalDays) * 100);

  return {
    workedDays: worked,
    absentDays: absent,
    totalDays,
    workedPct,
    absentPct,
    loading,
    error,
    refetch: fetchData
  };
}