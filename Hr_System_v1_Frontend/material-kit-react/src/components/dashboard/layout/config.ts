import type { NavItemConfig } from '@/types/nav-item';
import { paths } from '@/paths';

export const navItems = [
  { key: 'overview', title: 'Overview', href: paths.dashboard.overview, icon: 'chart-pie' },
  { key: 'leaves', title: 'Leaves', href: paths.dashboard.leaves, icon: 'users' },
  { key: 'attendance', title: 'Clock In/Out', href: paths.dashboard.attendance, icon: 'clock' },
  { key: 'account', title: 'Account', href: paths.dashboard.account, icon: 'user' },
] satisfies NavItemConfig[];
