'use client';

import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import type { SxProps } from '@mui/material/styles';
import type { ApexOptions } from 'apexcharts';
import dayjs from 'dayjs';
import { Chart } from '@/components/core/chart';
import { useWeeklyChart } from '@/hooks/use-weekly-chart';
import { TimeFormatter } from '@/utils/time-formatter';

export interface WeeklyHoursCardProps {
  sx?: SxProps;
  isAdminView?: boolean;
}

export function WeeklyHoursCard({ 
  sx, 
  isAdminView = false, 
}: WeeklyHoursCardProps): React.JSX.Element {
  const theme = useTheme();
  const monthTitle = dayjs().format('MMMM');
  const { labels, series, weekendIndices, loading, error } = useWeeklyChart();

  const displayLabels = isAdminView ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : labels;
  const displaySeries = isAdminView ? [0, 0, 0, 0, 0, 0, 0] : series;
  const displayWeekendIndices = isAdminView ? [5, 6] : weekendIndices;

  const chartOptions = React.useMemo<ApexOptions>(() => {
    const currentLabels = displayLabels;
    const currentWeekendIndices = displayWeekendIndices;
    
    const colors = currentLabels.map((_, index) => {
      return currentWeekendIndices.includes(index) 
        ? theme.palette.grey[400] 
        : theme.palette.primary.main; 
    });

    return {
      chart: { background: 'transparent', stacked: false, toolbar: { show: false } },
      colors: colors,
      dataLabels: { enabled: false },
      fill: { 
        opacity: currentLabels.map((_, index) => currentWeekendIndices.includes(index) ? 0.5 : 1), 
      },
      grid: {
        borderColor: theme.palette.divider,
        strokeDashArray: 2,
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
      },
      legend: { show: false },
      plotOptions: { 
        bar: { 
          columnWidth: '32px',
          distributed: true 
        } 
      },
      stroke: { colors: ['transparent'], show: true, width: 2 },
      theme: { mode: theme.palette.mode },
      xaxis: {
        axisBorder: { color: theme.palette.divider, show: true },
        axisTicks: { color: theme.palette.divider, show: true },
        categories: currentLabels,
        labels: { 
          offsetY: 5, 
          style: { 
            colors: currentLabels.map((_, index) => 
              currentWeekendIndices.includes(index) 
                ? theme.palette.text.disabled 
                : theme.palette.text.secondary
            )
          }
        },
      },
      yaxis: {
        min: 0,        
        max: Math.max(9, Math.max(...displaySeries) + 1),
        tickAmount: 9,
        labels: {
          formatter: (v) => {
            if (v === 0) return '0h';
            return TimeFormatter.formatDurationFromHours(v);
          },
          offsetX: -10,
          style: { colors: theme.palette.text.secondary },
        },
      },
      tooltip: {
        y: { 
          formatter: (v, { dataPointIndex }) => {
            const isWeekend = currentWeekendIndices.includes(dataPointIndex);
            const dayType = isWeekend ? ' (Weekend)' : ' (Weekday)';
            const formattedTime = v === 0 ? '0h 0m' : TimeFormatter.formatDurationFromHours(v);
            return `${formattedTime}${dayType}`;
          }
        },
      },
      annotations: {
        xaxis: currentWeekendIndices.map(index => ({
          x: currentLabels[index],
          borderColor: theme.palette.grey[300],
          label: {
            text: 'Weekend',
            style: {
              color: theme.palette.text.disabled,
              background: theme.palette.grey[100],
              fontSize: '10px'
            },
            orientation: 'horizontal',
            position: 'top',
            offsetY: -10
          }
        }))
      }
    };
  }, [displayLabels, displaySeries, theme, displayWeekendIndices]);

  if (error && !isAdminView) {
    return (
      <Card sx={sx}>
        <CardHeader title={`Hours • ${monthTitle}`} />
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
      <CardHeader
        title={`Hours • ${monthTitle}`}
        subheader="Last 7 days"
      />
      <CardContent>
        {loading && !isAdminView ? (
          <div style={{ height: 350, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography color="text.secondary">Loading...</Typography>
          </div>
        ) : (
          <Chart
            height={350}
            options={chartOptions}
            series={[{ name: 'Hours', data: displaySeries }]}  
            type="bar"
            width="100%"
          />
        )}
      </CardContent>
    </Card>
  );
}