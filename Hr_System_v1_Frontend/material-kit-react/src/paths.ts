export const paths = {
  home: '/',
  auth: {
    signIn: '/auth/sign-in',
  },
  dashboard: {
    overview: '/dashboard',
    account: '/dashboard/account',
    leaves: '/dashboard/leaves',
    attendance: '/dashboard/attendance',
  },
  admin: {
    root: '/admin',
    users: '/admin/users',
  },
  errors: { notFound: '/errors/not-found' },
} as const;
