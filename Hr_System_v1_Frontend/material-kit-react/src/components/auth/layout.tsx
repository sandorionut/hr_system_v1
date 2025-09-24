import * as React from 'react';
import Box from '@mui/material/Box';

export interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps): React.JSX.Element {
  return (
    <Box
      sx={{
        display: 'flex', 
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh', 
        p: 3,
      }}
    >
      <Box sx={{ maxWidth: '450px', width: '100%' }}>{children}</Box>
    </Box>
  );
}
