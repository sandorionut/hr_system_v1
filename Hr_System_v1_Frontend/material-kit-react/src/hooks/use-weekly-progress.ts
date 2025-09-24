import * as React from 'react';
import { attendanceService, type WeeklyProgress } from '@/services/attendance-service';
import { authService } from '@/services/auth-service';
import { useUser } from './use-user';

export function useWeeklyProgress() {
  const { user } = useUser();

  const [progressData, setProgressData] = React.useState<WeeklyProgress>({
    progressPct: 0,
    hoursWorked: 0,
    hoursGoal: 40
  });
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = authService.getToken();
      if (!token) return;

      const data = await attendanceService.getWeeklyProgress(token, user?.roleName);
      setProgressData(data);
    } 
    catch (error: any) {
      setError(error.message || 'Failed to fetch weekly progress');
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
    progressPct: progressData.progressPct,
    hoursWorked: progressData.hoursWorked,
    hoursGoal: progressData.hoursGoal,
    loading,
    error,
    refetch: fetchData
  };
}