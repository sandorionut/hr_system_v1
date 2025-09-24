'use client';

import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import type { SxProps } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { ListBulletsIcon } from '@phosphor-icons/react/dist/ssr/ListBullets';
import { TimeFormatter } from '@/utils/time-formatter';

export interface WeeklyHoursGoalProps {
  sx?: SxProps;
  value: number;           
  hoursWorked?: number;
  hoursGoal?: number;
  title: string;
  isAdminView?: boolean;
  useTimeFormatter?: boolean;      
}

export function WeeklyHoursGoal({
  value,
  sx,
  hoursWorked,
  hoursGoal,
  title = 'Weekly Hours Goal',
  isAdminView = false,
  useTimeFormatter = true, 
}: WeeklyHoursGoalProps): React.JSX.Element {
  const displayValue = isAdminView ? 0 : value;
  
  const displayHoursWorked = useTimeFormatter && hoursWorked !== undefined 
    ? TimeFormatter.formatDurationFromHours(hoursWorked)
    : hoursWorked !== undefined ? `${hoursWorked}h` : '0h';

  const displayHoursGoal = useTimeFormatter && hoursGoal !== undefined
    ? TimeFormatter.formatDurationFromHours(hoursGoal) 
    : hoursGoal !== undefined ? `${hoursGoal}h` : '40h';

  const safeValue = Number.isFinite(displayValue) ? Math.max(0, Math.min(100, displayValue)) : 0;
  const subtitle = `${displayHoursWorked} / ${displayHoursGoal}`;

  return (
    <Card sx={sx}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }} spacing={3}>
            <Stack spacing={1}>
              <Typography color="text.secondary" gutterBottom variant="overline">
                {title}
              </Typography>
              <Typography variant="h4">{safeValue}%</Typography>
              <Typography color="text.secondary" variant="caption">
                {subtitle}
              </Typography>
            </Stack>
            <Avatar sx={{ backgroundColor: 'var(--mui-palette-warning-main)', height: 56, width: 56 }}>
              <ListBulletsIcon fontSize="var(--icon-fontSize-lg)" />
            </Avatar>
          </Stack>

          <LinearProgress value={safeValue} variant="determinate" />
        </Stack>
      </CardContent>
    </Card>
  );
}