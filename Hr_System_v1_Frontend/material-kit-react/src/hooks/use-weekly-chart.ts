import * as React from 'react';
import dayjs from 'dayjs';
import { attendanceService } from '@/services/attendance-service';
import { authService } from '@/services/auth-service';
import { useUser } from './use-user';

export function useWeeklyChart() {
  const [labels, setLabels] = React.useState<string[]>([]);
  const [series, setSeries] = React.useState<number[]>([]);
  const [weekendIndices, setWeekendIndices] = React.useState<number[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const { user } = useUser();

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const days = Array.from({ length: 7 }, (_, i) => dayjs().subtract(6 - i, 'day'));
      const uiLabels = days.map(d => d.format('DD MMM'));
      const weekends: number[] = [];
      
      days.forEach((day, index) => {
        const dayOfWeek = day.day();
        if (dayOfWeek === 0 || dayOfWeek === 6) { 
          weekends.push(index);
        }
      });

      setLabels(uiLabels);
      setWeekendIndices(weekends);

      const token = authService.getToken();
      if (!token) {
        setSeries(new Array(7).fill(0));
        return;
      }

      const hoursArray = await attendanceService.getWeeklyHoursChart(token, user?.roleName);
      setSeries(hoursArray);
    } 
    catch (error: any) {
      setError(error.message || 'Failed to fetch weekly chart data');
      setSeries(new Array(7).fill(0));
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
    labels,
    series,
    weekendIndices,
    loading,
    error,
    refetch: fetchData
  };
}