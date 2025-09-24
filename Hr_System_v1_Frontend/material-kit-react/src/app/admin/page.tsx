import type { Metadata } from 'next';
import { config } from '@/config';
import ClientAdminPage from './client-page'; 

export const metadata = { 
  title: `Admin Panel | Dashboard | ${config.site.name}` 
} satisfies Metadata;

export default function Page() {
  return <ClientAdminPage />;
}