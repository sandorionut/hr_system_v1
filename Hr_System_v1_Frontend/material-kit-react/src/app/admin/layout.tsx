'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import { AdminGuard } from '@/components/auth/admin-guard';
import { AdminTopNav } from './admin-top-nav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <Box sx={{ p: 3 }}>
        <AdminTopNav />
        {children}
      </Box>
    </AdminGuard>
  );
}
