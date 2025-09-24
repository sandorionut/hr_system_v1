import * as React from 'react';
import { passwordService, type ChangePasswordParams } from '@/services/password-service';
import { pickErrorMessage, mapFieldErrors } from '@/utils/error-handler';
import { APP } from '@/config/app';

export function usePassword() {
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [pending, setPending] = React.useState(false);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [generalError, setGeneralError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});

  const token = typeof window !== 'undefined' ? localStorage.getItem(APP.TOKEN_KEY) : null;

  const changePassword = React.useCallback(async (params: ChangePasswordParams) => {
    if (!token) return;

    setPending(true);
    setSuccess(null);
    setGeneralError(null);
    setFieldErrors({});

    try {
      await passwordService.changePassword(token, params);
      setSuccess('Password updated successfully.');
      setNewPassword('');
      setConfirmPassword('');
    } 
    catch (err: any) {
      if (err.response?.data) {
        const { msg, fieldErrors: backendFieldErrors, hasDetailError } = pickErrorMessage(
          err.response.data, 
          'Failed to update password.'
        );

        if (hasDetailError) {
          setGeneralError(msg);
        } 
        else if (backendFieldErrors && Object.keys(backendFieldErrors).length > 0) {
          setFieldErrors(mapFieldErrors(backendFieldErrors));
        } 
        else {
          setGeneralError(msg);
        }
      } 
      else {
        setGeneralError('Network error while updating password');
      }
    } 
    finally {
      setPending(false);
    }
  }, [token]);

  const getFieldError = React.useCallback((fieldName: string): string | undefined => {
    const errors = fieldErrors[fieldName];
    return errors && errors.length > 0 ? errors[0] : undefined;
  }, [fieldErrors]);

  const getAllFieldMessages = React.useCallback((fieldName: string): string[] => {
    return fieldErrors[fieldName] || [];
  }, [fieldErrors]);

  const clearAll = React.useCallback(() => {
    setSuccess(null);
    setGeneralError(null);
    setFieldErrors({});
  }, []);

  return {
    newPassword,
    confirmPassword,
    pending,
    success,
    generalError,
    fieldErrors,
    setNewPassword,
    setConfirmPassword,
    changePassword,
    getFieldError,
    getAllFieldMessages,
    clearAll
  };
}