export const APP = {
  TOKEN_KEY: 'hr-token',                          
  API_BASE: process.env.NEXT_PUBLIC_API_URL || 'https://localhost:7114/api',
} as const;