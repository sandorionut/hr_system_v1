'use client';

import * as React from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { HoursThisMonth } from '@/components/dashboard/overview/hours-this-month';
import { WeeklyHoursCard } from '@/components/dashboard/overview/weekly-hours-card';
import { WeeklyHoursGoal } from '@/components/dashboard/overview/weekly-hours-goal';
import { HoursThisWeek } from '@/components/dashboard/overview/hours-this-week';
import { AttendanceThisWeek } from '@/components/dashboard/overview/attendance-this-week';
import { useMonthlyHours } from '@/hooks/use-hours-this-month'
import { useWeeklyHours } from '@/hooks/use-hours-this-week';
import { useWeeklyProgress } from '@/hooks/use-weekly-progress';
import { useUser } from '@/hooks/use-user';
import { TimeFormatter } from '@/utils/time-formatter';

export default function Page(): React.JSX.Element {
  const { user } = useUser();
  const isAdmin = user?.roleName === 'Admin';

  const { 
    hoursMonth, 
    loading: monthlyLoading,
  } = useMonthlyHours();

  const { 
    hoursWeek, 
    loading: weeklyLoading,
  } = useWeeklyHours();

  const { 
    progressPct, 
    hoursGoal, 
    loading: progressLoading,
  } = useWeeklyProgress();

  return (
    <Box>
      {isAdmin && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Welcome, Admin!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Admin Dashboard - Use the Admin Panel button to manage the system. Charts below show placeholder data.
          </Typography>
        </Box>
      )}

      <Grid container spacing={3}>
        <Grid size={{ lg: 3, sm: 6, xs: 12 }}>
          <HoursThisMonth
            value={isAdmin ? "—" : (monthlyLoading ? '—' : TimeFormatter.formatDurationFromHours(hoursMonth))}
            sx={{ 
              height: '100%',
              ...(isAdmin && {
                opacity: 0.6,
                position: 'relative',
                '&::after': {
                  content: '"Admin View"',
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  fontSize: '10px',
                  color: 'text.disabled',
                  backgroundColor: 'grey.100',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                }
              })
            }}
          />
        </Grid>
        
        <Grid size={{ lg: 3, sm: 6, xs: 12 }}>
          <HoursThisWeek
            value={isAdmin ? "—" : (weeklyLoading ? '—' : TimeFormatter.formatDurationFromHours(hoursWeek))}
            sx={{ 
              height: '100%',
              ...(isAdmin && {
                opacity: 0.6,
                position: 'relative',
                '&::after': {
                  content: '"Admin View"',
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  fontSize: '10px',
                  color: 'text.disabled',
                  backgroundColor: 'grey.100',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                }
              })
            }}
          />
        </Grid>

        <Grid size={{ lg: 3, sm: 6, xs: 12 }}>
          <WeeklyHoursGoal
            sx={{ 
              height: '100%',
              ...(isAdmin && {
                opacity: 0.6,
                position: 'relative',
                '&::after': {
                  content: '"Admin View"',
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  fontSize: '10px',
                  color: 'text.disabled',
                  backgroundColor: 'grey.100',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                }
              })
            }}
            value={isAdmin ? 0 : (progressLoading ? 0 : progressPct)}
            hoursWorked={isAdmin ? 0 : (weeklyLoading ? 0 : hoursWeek)}
            hoursGoal={isAdmin ? 40 : (progressLoading ? 40 : hoursGoal)}
            title="Weekly Hours Goal"
            isAdminView={isAdmin}
            useTimeFormatter={true}
          />
        </Grid>

        <Grid size={{ lg: 8, xs: 12 }}>
          <Box sx={{ position: 'relative' }}>
            {isAdmin && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  zIndex: 10,
                  backgroundColor: 'grey.100',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  fontSize: '12px',
                  color: 'text.disabled',
                }}
              >
                Admin View - No Data
              </Box>
            )}
            <WeeklyHoursCard 
              sx={{ 
                height: '100%',
                ...(isAdmin && {
                  opacity: 0.6,
                  pointerEvents: 'none',
                })
              }} 
              isAdminView={isAdmin} 
            />
          </Box>
        </Grid>

        <Grid size={{ lg: 4, md: 6, xs: 12 }}>
          <Box sx={{ position: 'relative' }}>
            {isAdmin && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  zIndex: 10,
                  backgroundColor: 'grey.100',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  fontSize: '12px',
                  color: 'text.disabled',
                }}
              >
                Admin View - No Data
              </Box>
            )}
            <AttendanceThisWeek 
              sx={{ 
                height: '100%',
                ...(isAdmin && {
                  opacity: 0.6,
                  pointerEvents: 'none',
                })
              }}
              isAdminView={isAdmin} 
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}