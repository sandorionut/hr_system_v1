'use client';

import * as React from 'react';
import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/use-user';
import { GearSixIcon } from '@phosphor-icons/react/dist/ssr/GearSix';

export function AdminLink(): React.JSX.Element | null {
  const { user } = useUser();
  const router = useRouter();

  if (!user || user.roleId !== 1) {
    return null;
  }

  const handleAdminClick = () => {
    router.push('/admin');
  };

  return (
    <Button
      onClick={handleAdminClick}
      variant="contained"
      startIcon={<GearSixIcon fontSize="var(--icon-fontSize-md)" />}
      sx={{
        backgroundColor: 'var(--mui-palette-primary-main)',
        color: 'var(--mui-palette-primary-contrastText)',
        '&:hover': {
          backgroundColor: 'var(--mui-palette-primary-dark)',
        },
        textTransform: 'none',
        fontWeight: 600,
        px: 2,
        py: 1,
      }}
    >
      Admin Panel
    </Button>
  );
}