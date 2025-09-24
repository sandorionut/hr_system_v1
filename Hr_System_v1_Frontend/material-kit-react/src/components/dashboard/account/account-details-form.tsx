'use client';

import * as React from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import { useProfile } from '@/hooks/use-profile';
import { usePassword } from '@/hooks/use-password';
import { useUser } from '@/hooks/use-user';

export default function AccountDetailsForm(): React.JSX.Element {
  const { user } = useUser();
  const isAdmin = user?.roleName === 'Admin';

  const { 
    profile, 
    banner: profileBanner, 
    saving: profileSaving, 
    fieldErrors: profileFieldErrors,
    getFieldError, 
    handleChange: handleProfileChange, 
    updateProfile,
    setBanner: setProfileBanner
  } = useProfile();

  const {
    newPassword,
    confirmPassword,
    pending: pwdPending,
    success: pwdSuccess,
    generalError: pwdError,
    setNewPassword,
    setConfirmPassword,
    changePassword,
    getFieldError: getPasswordFieldError,
    getAllFieldMessages,
    clearAll: clearPasswordState
  } = usePassword();

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await updateProfile(profile);
    
    if (success) {
      setTimeout(() => {
      window.location.reload();
    }, 1000);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await changePassword({ newPassword, confirmPassword });
  };

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={3}
      alignItems="stretch"
    >
      <Box flex={1} minWidth={0}>
        <form onSubmit={handleProfileSave}>
          <Card>
            <CardHeader 
              subheader={isAdmin ? "Admin profile settings" : "The information can be edited"} 
              title="Profile" 
            />
            {profileBanner && (profileBanner.type === 'success' || Object.keys(profileFieldErrors).length === 0) && (
              <Alert severity={profileBanner.type} onClose={() => setProfileBanner(null)} sx={{ mx: 2, mb: 2 }}>
                {profileBanner.msg}
              </Alert>
            )}
            <Divider />
            <CardContent>
              <Stack spacing={3}>
                {!isAdmin && (
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                    <FormControl fullWidth>
                      <InputLabel>First name</InputLabel>
                      <OutlinedInput 
                        name="firstName" 
                        value={profile.firstName ?? ''} 
                        onChange={handleProfileChange} 
                        label="First name" 
                      />
                    </FormControl>
                    <FormControl fullWidth>
                      <InputLabel>Last name</InputLabel>
                      <OutlinedInput 
                        name="lastName" 
                        value={profile.lastName ?? ''} 
                        onChange={handleProfileChange} 
                        label="Last name" 
                      />
                    </FormControl>
                  </Stack>
                )}

                <FormControl fullWidth error={!!getFieldError('email')}>
                  <InputLabel>Email address</InputLabel>
                  <OutlinedInput 
                    name="email" 
                    value={profile.email ?? ''} 
                    onChange={handleProfileChange} 
                    label="Email address" 
                  />
                  {getFieldError('email') && (
                    <FormHelperText>{getFieldError('email')}</FormHelperText>
                  )}
                </FormControl>

                {!isAdmin && (
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                    <FormControl fullWidth>
                      <InputLabel>Department</InputLabel>
                      <OutlinedInput 
                        name="department" 
                        value={profile.department ?? ''} 
                        onChange={handleProfileChange} 
                        label="Department" 
                        disabled
                      />
                    </FormControl>
                    <FormControl fullWidth>
                      <InputLabel>Position</InputLabel>
                      <OutlinedInput 
                        name="position" 
                        value={profile.position ?? ''} 
                        onChange={handleProfileChange} 
                        label="Position" 
                        disabled
                      />
                    </FormControl>
                  </Stack>
                )}

                {isAdmin && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    As an admin user, only email address can be updated. Name, department, and position fields are not applicable for admin accounts.
                  </Alert>
                )}
              </Stack>
            </CardContent>
            <Divider />
            <CardActions sx={{ justifyContent: 'flex-end' }}>
              <Button variant="contained" type="submit" disabled={profileSaving}>
                {profileSaving ? 'Saving...' : 'Save details'}
              </Button>
            </CardActions>
          </Card>
        </form>
      </Box>

      <Box flex={1} minWidth={0}>
        <form onSubmit={handlePasswordSubmit}>
          <Card>
            <CardHeader subheader="Update password" title="Password" />
            <Divider />
            <CardContent>
              <Stack spacing={3} sx={{ maxWidth: 560 }}>
                {pwdError && <Alert severity="error">{pwdError}</Alert>}
                
                {pwdSuccess && <Alert severity="success">{pwdSuccess}</Alert>}

                <FormControl fullWidth error={!!getPasswordFieldError('password')}>
                  <InputLabel>New password</InputLabel>
                  <OutlinedInput
                    label="New password"
                    name="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  {getAllFieldMessages('password').map((error, index) => (
                    <FormHelperText key={index}>{error}</FormHelperText>
                  ))}
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel>Confirm new password</InputLabel>
                  <OutlinedInput
                    label="Confirm new password"
                    name="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </FormControl>
              </Stack>
            </CardContent>
            <Divider />
            <CardActions sx={{ justifyContent: 'flex-end' }}>
              <Button type="submit" variant="contained" disabled={pwdPending}>
                {pwdPending ? 'Saving...' : 'Update'}
              </Button>
            </CardActions>
          </Card>
        </form>
      </Box>
    </Stack>
  );
}