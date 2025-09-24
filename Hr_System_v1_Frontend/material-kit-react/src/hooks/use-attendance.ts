import * as React from 'react';
import { attendanceService, type TodaySession } from '@/services/attendance-service';
import { authService } from '@/services/auth-service';

export function useAttendance() {
  const [submitting, setSubmitting] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [hoursToday, setHoursToday] = React.useState<number | null>(null);
  const [sessions, setSessions] = React.useState<TodaySession[]>([]);
  const [loadingSessions, setLoadingSessions] = React.useState(false);

  const loadOverview = React.useCallback(async () => {
    try {
      const token = authService.getToken();
      if (!token) return;

      const hoursWorked = await attendanceService.getTodayHours(token);
      setHoursToday(hoursWorked ?? null);
    } 
    catch {
      setHoursToday(null);
    }
  }, []);

  const loadTodaySessions = React.useCallback(async () => {
    try {
      setLoadingSessions(true);
      const token = authService.getToken();
      if (!token) {
        setSessions([]);
        return;
      }

      const sessions = await attendanceService.getTodaySessions(token);
      setSessions(sessions);
    } 
    catch {
      setSessions([]);
    }
    finally {
      setLoadingSessions(false);
    }
  }, []);

  const refreshData = React.useCallback(async () => {
    await Promise.all([loadOverview(), loadTodaySessions()]);
  }, [loadOverview, loadTodaySessions]);

  React.useEffect(() => {
    refreshData();
  }, [refreshData]);

  const performAction = React.useCallback(async (action: 'clock-in' | 'clock-out') => {
    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const token = authService.getToken();
      if (!token) throw new Error('Not authenticated');

      if (action === 'clock-in') {
        await attendanceService.clockIn(token);
        setMessage('Clock-in successful.');
      } else {
        await attendanceService.clockOut(token);
        setMessage('Clock-out successful.');
      }

      await refreshData();
    } 
    catch (e: any) {
      const errorMessage = e?.response?.data || e?.message || `Failed to ${action}.`;
      setError(errorMessage);
    } 
    finally {
      setSubmitting(false);
    }
  }, [refreshData]);

  const clockIn = React.useCallback(() => performAction('clock-in'), [performAction]);
  const clockOut = React.useCallback(() => performAction('clock-out'), [performAction]);

  const clearMessages = React.useCallback(() => {
    setMessage(null);
    setError(null);
  }, []);

  return {
    submitting,
    message,
    error,
    hoursToday,
    sessions,
    loadingSessions,
    clockIn,
    clockOut,
    refreshData,
    clearMessages
  };
}