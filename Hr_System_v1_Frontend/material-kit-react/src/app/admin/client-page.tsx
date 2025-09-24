'use client'

import * as React from 'react';
import Link from 'next/link';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { useUser } from '@/hooks/use-user';
import { paths } from '@/paths';

const tiles = [
  { title: 'Manage Users', desc: 'View & activate/deactivate users', href: paths.admin.users },
];

export default function AdminHome(): React.JSX.Element {
  const { user, isLoading } = useUser();

  if (isLoading) {
    return (
      <Stack spacing={2} sx={{ maxWidth: 900, p: 3, alignItems: 'center' }}>
        <CircularProgress />
        <Typography>Loading admin panel...</Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: 900, p: 3 }}>
      <Stack spacing={1}>
        <Typography variant="h4">Admin Panel</Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome, {user?.email}!
        </Typography>
      </Stack>
      
      <Stack
        spacing={2}
        direction={{ xs: 'column', sm: 'row' }}
        useFlexGap
        sx={{ '& > *': { flex: 1 } }}
      >
        {tiles.map((t) => (
          <Card key={t.title} variant="outlined" sx={{ minHeight: 140 }}>
            <CardActionArea component={Link} href={t.href} sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6">{t.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {t.desc}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}