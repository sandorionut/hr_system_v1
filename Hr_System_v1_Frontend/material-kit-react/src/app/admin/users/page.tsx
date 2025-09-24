import type { Metadata } from 'next';
import { config } from '@/config';
import ClientUsersPage from './client-page';

export const metadata = { 
  title: `Manage Users | Admin | ${config.site.name}` 
} satisfies Metadata;

export default function Page() {
  return <ClientUsersPage />;
}