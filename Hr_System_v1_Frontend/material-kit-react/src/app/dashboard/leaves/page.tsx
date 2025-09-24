import type { Metadata } from 'next';
import { config } from '@/config';
import ClientLeaveRequestsPage from './client-page';

export const metadata: Metadata = {
  title: `Leave Requests | Dashboard | ${config.site.name}`,
};

export default function Page() {
  return <ClientLeaveRequestsPage />;
}