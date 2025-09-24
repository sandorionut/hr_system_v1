'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { paths } from '@/paths';

type Item = { label: string; href: string };

const ITEMS: Item[] = [
  { label: 'Admin Home', href: paths.admin.root },
  { label: 'Dashboard',  href: paths.dashboard.overview },
];

export function AdminTopNav(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', justifyContent: 'flex-start', p: 2, pt: 0 }}
      >
        {ITEMS.map((it) => {
          const active =
            pathname === it.href ||
            (it.href !== paths.admin.root && pathname.startsWith(it.href));

          return (
            <Button
              key={it.href}
              component={Link}
              href={it.href}
              size="small"
              variant={active ? 'contained' : 'outlined'}
              sx={{ textTransform: 'none' }}
            >
              {it.label}
            </Button>
          );
        })}
      </Stack>
      <Divider sx={{ mb: 2 }} />
    </>
  );
}
