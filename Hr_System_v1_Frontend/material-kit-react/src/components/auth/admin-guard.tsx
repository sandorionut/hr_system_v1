'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useUser } from '@/hooks/use-user';

const isAdmin = (role: unknown) => role === 1;

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useUser();
  const router = useRouter();

  React.useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace('/auth/sign-in?returnTo=%2Fadmin'); return; }
    if (!isAdmin(user.roleId)) { router.replace('/errors/not-found'); }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <Box sx={{ p: 6, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!user || !isAdmin(user.roleId)) return null;

  return <>{children}</>;
}