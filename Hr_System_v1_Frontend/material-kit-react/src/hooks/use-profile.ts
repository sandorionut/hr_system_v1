import * as React from 'react';
import { type ProfileForm, profileService } from '@/services/profile-service';
import { pickErrorMessage, mapFieldErrors } from '@/utils/error-handler';
import { APP } from '@/config/app';

export function useProfile() {
  const [profile, setProfile] = React.useState<ProfileForm>({
    firstName: '', lastName: '', email: '', department: '', position: ''
  });
  const [banner, setBanner] = React.useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});

  const token = typeof window !== 'undefined' ? localStorage.getItem(APP.TOKEN_KEY) : null;

  const loadProfile = React.useCallback(async () => {
    if (!token) return;
    
    try {
      const profileData = await profileService.getProfile(token);
      setProfile(profileData);
    } 
    catch {
      setBanner({ type: 'error', msg: 'Could not load your profile.' });
    }
  }, [token]);

  const updateProfile = React.useCallback(async (profileData: ProfileForm) => {
    if (!token) return false;
    
    setSaving(true);
    setBanner(null);
    setFieldErrors({});
    
    try {
      await profileService.updateProfile(token, profileData);
      setBanner({ type: 'success', msg: 'Information was updated.' });
      return true;
    } 
    catch (err: any) {
      if (err.response?.data) {
        const { msg, fieldErrors: backendErrors } = pickErrorMessage(err.response.data, 'Failed to update profile.');
        
        if (backendErrors && Object.keys(backendErrors).length > 0) {
          setFieldErrors(mapFieldErrors(backendErrors));
        }
        
        setBanner({ type: 'error', msg: msg });
      } 
      else {
        setBanner({ type: 'error', msg: 'Failed to update profile.' });
      }
      return false;
    } 
    finally {
      setSaving(false);
    }
  }, [token]);

  const getFieldError = React.useCallback((fieldName: string): string | undefined => {
    const errors = fieldErrors[fieldName];
    return errors && errors.length > 0 ? errors[0] : undefined;
  }, [fieldErrors]);

  const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile(p => ({ ...p, [e.target.name]: e.target.value }));
  }, []);

  React.useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return {
    profile,
    banner,
    saving,
    fieldErrors,
    getFieldError,
    handleChange,
    updateProfile,
    setBanner
  };
}