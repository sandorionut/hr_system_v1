import * as React from 'react';
import { attendanceService } from '@/services/attendance-service';
import { authService } from '@/services/auth-service';
import { useUser } from './use-user';

export function useMonthlyHours() {
  const { user } = useUser();
  const [hoursMonth, setHoursMonth] = React.useState(0);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = authService.getToken();
      
      if (!token) 
        return;

      const thisMonth = await attendanceService.getThisMonthHours(token, user?.roleName);

      setHoursMonth(thisMonth);
    } 
    catch (error: any) {
      setError(error.message || 'Failed to fetch monthly hours');
    } 
    finally {
      setLoading(false);
    }
  }, [user?.roleName]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData, user]);

  return {
    hoursMonth,
    loading,
    error,
    refetch: fetchData
  };
}