import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService, type SignInParams } from '@/services/auth-service';
import { pickErrorMessage, mapFieldErrors } from '@/utils/error-handler';
import { useUser } from '@/hooks/use-user';
import { paths } from '@/paths';
import { APP } from '@/config/app';

export function useSignIn() {
  const router = useRouter();
  const { checkSession } = useUser();
  const searchParams = useSearchParams();
  
  const [isPending, setIsPending] = React.useState(false);
  const [generalError, setGeneralError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});

  const signIn = React.useCallback(async (params: SignInParams) => {
    setIsPending(true);
    setGeneralError(null);
    setFieldErrors({});

    try {
      const authResponse = await authService.signIn(params);
      
      localStorage.setItem(APP.TOKEN_KEY, authResponse.token);

      await checkSession?.();

      const user = await authService.getUser(authResponse.token);

      if (!user?.isActive) {
        localStorage.removeItem(APP.TOKEN_KEY);
        setGeneralError('This account is deactivated. Please contact an administrator.');
        setIsPending(false);
        return;
      }

      const returnTo = searchParams.get('returnTo');
      const isAdmin = user?.roleName === 'Admin';
      const target = returnTo || (isAdmin ? paths.admin.root : paths.dashboard.overview);

      router.replace(target);

    } 
    catch (err: any) {
      if (err.response?.data) {
        const { msg, fieldErrors: backendFieldErrors, hasDetailError } = pickErrorMessage(
          err.response.data,
          'Login failed.'
        );

        if (backendFieldErrors && Object.keys(backendFieldErrors).length > 0) {
          const mappedErrors = mapFieldErrors(backendFieldErrors);
          setFieldErrors(mappedErrors);
        } 
        else {
          setGeneralError(msg);
        }
      } 
      else {
        setGeneralError('Network error. Please try again.');
      }
      setIsPending(false);
    }
  }, [checkSession, router, searchParams]);

  const getFieldError = React.useCallback((fieldName: string): string | undefined => {
    const errors = fieldErrors[fieldName];
    return errors && errors.length > 0 ? errors[0] : undefined;
  }, [fieldErrors]);

  const clearErrors = React.useCallback(() => {
    setGeneralError(null);
    setFieldErrors({});
  }, []);

  return {
    isPending,
    generalError,
    fieldErrors,
    signIn,
    getFieldError,
    clearErrors
  };
}