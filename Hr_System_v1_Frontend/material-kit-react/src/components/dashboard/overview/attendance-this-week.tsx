'use client';

import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import type { SxProps } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { ApexOptions } from 'apexcharts';
import { Chart } from '@/components/core/chart';
import { CalendarCheckIcon } from '@phosphor-icons/react/dist/ssr/CalendarCheck';
import { CalendarXIcon } from '@phosphor-icons/react/dist/ssr/CalendarX';
import { useAttendanceBreakdown } from '@/hooks/use-attendance-breakdown';

export interface AttendanceThisWeekProps {
  sx?: SxProps;
  title?: string;
  isAdminView?: boolean; 
}

export function AttendanceThisWeek({
  sx,
  title = 'Attendance This Week',
  isAdminView = false,
}: AttendanceThisWeekProps): React.JSX.Element {
  const theme = useTheme();
  
  const { 
    workedDays, 
    absentDays, 
    totalDays, 
    workedPct, 
    absentPct, 
    loading, 
    error 
  } = useAttendanceBreakdown();

  const displayWorkedDays = isAdminView ? 0 : workedDays;
  const displayAbsentDays = isAdminView ? 5 : absentDays; 
  const displayWorkedPct = isAdminView ? 0 : workedPct;
  const displayAbsentPct = isAdminView ? 100 : absentPct;

  const labels = ['Worked', 'Absent'];
  const chartOptions: ApexOptions = {
    chart: { background: 'transparent' },
    colors: [theme.palette.primary.main, theme.palette.warning.main],
    dataLabels: { enabled: false },
    labels,
    legend: { show: false },
    plotOptions: { pie: { expandOnClick: false, donut: { size: '70%' } } },
    states: { active: { filter: { type: 'none' } }, hover: { filter: { type: 'none' } } },
    stroke: { width: 0 },
    theme: { mode: theme.palette.mode },
    tooltip: { fillSeriesColor: false },
  };

  if (error && !isAdminView) {
    return (
      <Card sx={sx}>
        <CardHeader title={title} />
        <CardContent>
          <Typography color="error" variant="body2" sx={{ textAlign: 'center', py: 4 }}>
            {error}
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={sx}>
      <CardHeader title={title} />
      <CardContent>
        <Stack spacing={2}>
          {loading && !isAdminView ? (
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography color="text.secondary">Loading...</Typography>
            </div>
          ) : (
            <>
              <Chart
                height={300}
                options={chartOptions}
                series={[displayWorkedDays, displayAbsentDays]}
                type="donut"
                width="100%"
              />

              <Stack direction="row" spacing={4} sx={{ alignItems: 'center', justifyContent: 'center' }}>
                <LegendItem
                  icon={<CalendarCheckIcon fontSize="var(--icon-fontSize-lg)" />}
                  label="Worked"
                  value={`${displayWorkedDays}d`}
                  percent={`${displayWorkedPct}%`}
                />
                <LegendItem
                  icon={<CalendarXIcon fontSize="var(--icon-fontSize-lg)" />}
                  label="Absent"
                  value={`${displayAbsentDays}d`}
                  percent={`${displayAbsentPct}%`}
                />
              </Stack>

              <Typography color="text.secondary" variant="caption" sx={{ textAlign: 'center' }}>
                Business days • {totalDays} total days
                {isAdminView && ' • Admin View'}
              </Typography>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

function LegendItem({ icon, label, value, percent }: { icon: React.ReactNode; label: string; value: string; percent: string }) {
  return (
    <Stack spacing={0.5} sx={{ alignItems: 'center' }}>
      {icon}
      <Typography variant="h6">{label}</Typography>
      <Typography color="text.secondary" variant="subtitle2">{value} • {percent}</Typography>
    </Stack>
  );
}