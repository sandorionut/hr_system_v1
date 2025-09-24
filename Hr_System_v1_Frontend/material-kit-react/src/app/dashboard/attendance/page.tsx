'use client';

import * as React from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useAttendance } from '@/hooks/use-attendance';
import { useUser } from '@/hooks/use-user';
import { TimeFormatter } from '@/utils/time-formatter';

export default function AttendancePage(): React.JSX.Element {
  const { user } = useUser();
  const isAdmin = user?.roleId === 1;

  const {
    submitting,
    message,
    error,
    hoursToday,
    sessions,
    loadingSessions,
    clockIn,
    clockOut
  } = useAttendance();

  return (
    <Stack spacing={3}>
      <Typography variant="h4">Clock In / Clock Out</Typography>

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      {isAdmin && (
        <Alert severity="info">
          Admin users cannot clock in or out. This feature is only available for employees.
        </Alert>
      )}

      <Card>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center' }}>
            <Button 
              variant="contained" 
              onClick={clockIn} 
              disabled={submitting || isAdmin}
            >
              Clock In
            </Button>
            <Button 
              variant="outlined" 
              onClick={clockOut} 
              disabled={submitting || isAdmin}
            >
              Clock Out
            </Button>

            <Stack sx={{ ml: { sm: 'auto' } }}>
            <Typography color="text.secondary" variant="overline">
              Hours Today
            </Typography>
            <Typography variant="h6">
              {hoursToday != null ? TimeFormatter.formatDurationFromHours(hoursToday) : '—'}
            </Typography>
          </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Today's Sessions
          </Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Clock In</TableCell>
                <TableCell>Clock Out</TableCell>
                <TableCell align="right">Duration</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingSessions ? (
                <TableRow>
                  <TableCell colSpan={3}>Loading…</TableCell>
                </TableRow>
              ) : sessions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3}>
                    {isAdmin ? 'No attendance data for admin users.' : 'No sessions today.'}
                  </TableCell>
                </TableRow>
              ) : (
                sessions.map((session, index) => (
                  <TableRow key={index}>
                    <TableCell>{TimeFormatter.formatTime(session.clockIn)}</TableCell>
                    <TableCell>{TimeFormatter.formatTime(session.clockOut)}</TableCell>
                    <TableCell align="right">{TimeFormatter.formatDuration(session)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Stack>
  );
}