'use client';

import * as React from 'react';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';
import Collapse from '@mui/material/Collapse';
import { PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { CaretDownIcon } from '@phosphor-icons/react/dist/ssr/CaretDown';
import { CaretUpIcon } from '@phosphor-icons/react/dist/ssr/CaretUp';
import { pickErrorMessage } from '@/utils/error-handler';
import { APP } from '@/config/app';

type UserRow = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  role: number | string;
  isActive: boolean;
};

type CreateUserForm = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleId: number | '';
  departmentId: number | '';
  positionId: number | '';
};

type Department = {
  id: number;
  departmentName: string; 
};

type Position = {
  id: number;
  positionName: string; 
};

type Role = {
  id: number;
  roleName: string;
};

export default function AdminUsersPage(): React.JSX.Element {
  const [rows, setRows] = React.useState<UserRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const [createForm, setCreateForm] = React.useState<CreateUserForm>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    roleId: '',
    departmentId: '',
    positionId: ''
  });
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [positions, setPositions] = React.useState<Position[]>([]);
  const [roles, setRoles] = React.useState<Role[]>([]);
  const [creating, setCreating] = React.useState(false);
  const [createErrors, setCreateErrors] = React.useState<Record<string, string>>({});

  const [searchId, setSearchId] = React.useState<string>('');
  const [searching, setSearching] = React.useState(false);
  const [filtered, setFiltered] = React.useState(false);
  const [, setSelected] = React.useState<UserRow | null>(null);

  const [toast, setToast] = React.useState<{ open: boolean; msg: string; sev: 'success' | 'error' }>({
    open: false, msg: '', sev: 'success'
  });

  const token = typeof window !== 'undefined' ? localStorage.getItem(APP.TOKEN_KEY) : null;

  const roleLabel = (val: number | string) => {
    const n = typeof val === 'string' && /^\d+$/.test(val) ? Number(val) : val;
    const role = roles.find(r => r.id === n);
    return role ? role.roleName : String(val);
  };

  const fetchRoles = React.useCallback(async () => {
    try {
      const res = await fetch(`${APP.API_BASE}/Admin/roles`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.ok) {
        const data = await res.json();
        console.log('Raw roles data from backend:', data);
        
        if (Array.isArray(data)) {
          const roleObjects = data.filter((role: any) => role.roleName.toLowerCase() !== 'admin');
          console.log('Filtered roles:', roleObjects);
          setRoles(roleObjects);
        }
      }
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  }, [token]);

  const fetchDepartments = React.useCallback(async () => {
    try {
      const res = await fetch(`${APP.API_BASE}/Admin/departments`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.ok) {
        const data = await res.json();
        console.log('Raw departments data from backend:', data);
        setDepartments(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  }, [token]);

  const fetchPositions = React.useCallback(async (departmentName: string) => {
    if (!departmentName) {
      setPositions([]);
      return;
    }

    try {
      const res = await fetch(`${APP.API_BASE}/Admin/positions/${encodeURIComponent(departmentName)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.ok) {
        const data = await res.json();
        console.log('Raw positions data from backend:', data);
        setPositions(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch positions:', error);
      setPositions([]);
    }
  }, [token]);

  const fetchUsers = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${APP.API_BASE}/Admin/all/users`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setRows(Array.isArray(data) ? data : []);
      setSelected(null);
      setFiltered(false);
    } catch {
      setRows([]);
      setToast({ open: true, msg: 'Failed to load users', sev: 'error' });
    } finally {
      setLoading(false);
    }
  }, [token]);

  React.useEffect(() => { 
    fetchUsers(); 
    fetchDepartments();
    fetchRoles();
  }, [fetchUsers, fetchDepartments, fetchRoles]);

  React.useEffect(() => {
    if (createForm.departmentId) {
      const selectedDepartment = departments.find(dept => dept.id === createForm.departmentId);
      if (selectedDepartment) {
        fetchPositions(selectedDepartment.departmentName);
        if (createForm.positionId) {
          setCreateForm(prev => ({ ...prev, positionId: '' }));
        }
      }
    } else {
      setPositions([]);
    }
  }, [createForm.departmentId, departments, fetchPositions]);

  const handleCreateFormChange = (field: keyof CreateUserForm, value: any) => {
    setCreateForm(prev => ({ ...prev, [field]: value }));
    if (createErrors[field]) {
      setCreateErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleCreateUser = async () => {
    setCreating(true);
    setCreateErrors({});

    try {
      const payload = {
        firstName: createForm.firstName,
        lastName: createForm.lastName,
        email: createForm.email,
        password: createForm.password,
        roleId: createForm.roleId,
        departmentId: createForm.departmentId,
        positionId: createForm.positionId
      };

      console.log('Sending payload:', payload);

      const res = await fetch(`${APP.API_BASE}/Admin/create/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.log('Create user error:', errorData);
        
        const { msg, fieldErrors: backendFieldErrors, hasDetailError } = pickErrorMessage(
          errorData,
          'Failed to create user.'
        );

        if (backendFieldErrors && Object.keys(backendFieldErrors).length > 0) {
          const mappedErrors: Record<string, string> = {};
          
          Object.entries(backendFieldErrors).forEach(([key, messages]) => {
            const errorMessage = Array.isArray(messages) ? messages[0] : messages;
            
            switch (key.toLowerCase()) {
              case 'firstname':
                mappedErrors.firstName = errorMessage;
                break;
              case 'lastname':
                mappedErrors.lastName = errorMessage;
                break;
              case 'email':
                mappedErrors.email = errorMessage;
                break;
              case 'password':
                mappedErrors.password = errorMessage;
                break;
              case 'roleid':
                mappedErrors.roleId = errorMessage;
                break;
              case 'departmentid':
                mappedErrors.departmentId = errorMessage;
                break;
              case 'positionid':
                mappedErrors.positionId = errorMessage;
                break;
              default:
                setToast({ open: true, msg: errorMessage, sev: 'error' });
                break;
            }
          });

          if (Object.keys(mappedErrors).length > 0) {
            setCreateErrors(mappedErrors);
          }
        } else {
          setToast({ open: true, msg: msg, sev: 'error' });
        }
        
        return;
      }

      setToast({ open: true, msg: 'User created successfully!', sev: 'success' });
      setCreateForm({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        roleId: '',
        departmentId: '',
        positionId: ''
      });
      setShowCreateForm(false);
      fetchUsers();

    } catch (error: any) {
      console.log('Network error:', error);
      setToast({ open: true, msg: 'Network error. Please try again.', sev: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const searchByEmail = async () => {
    const email = searchId.trim();
    if (!email) {
      setToast({ open: true, msg: 'Enter a valid email address', sev: 'error' });
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`${APP.API_BASE}/Admin/user/${encodeURIComponent(email)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      });
      if (res.status === 404) {
        setRows([]);
        setSelected(null);
        setFiltered(true);
        setToast({ open: true, msg: `User with email ${email} not found`, sev: 'error' });
        return;
      }
      if (!res.ok) throw new Error(await res.text());
      const user: UserRow = await res.json();
      setRows([user]);
      setSelected(user);
      setFiltered(true);
    } catch (e: any) {
      setToast({ open: true, msg: e?.message || 'Search failed', sev: 'error' });
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchId('');
    setSelected(null);
    setFiltered(false);
    fetchUsers();
  };

  const onToggleActive = async (u: UserRow) => {
    try {
      const url = `${APP.API_BASE}/Admin/${u.isActive ? 'deactivate' : 'reactivate'}/user/${u.id}`;
      const res = await fetch(url, {
        method: 'PUT',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(await res.text());
      setToast({ open: true, msg: u.isActive ? 'User deactivated' : 'User reactivated', sev: 'success' });
      fetchUsers();
    } catch {
      setToast({ open: true, msg: 'Operation failed', sev: 'error' });
    }
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 3 }}>Users Management</Typography>

      <Card sx={{ mb: 3 }}>
        <CardHeader
          title="Create New User"
          action={
            <Button
              onClick={() => setShowCreateForm(!showCreateForm)}
              startIcon={showCreateForm ? <CaretUpIcon /> : <CaretDownIcon />}
              variant="outlined"
            >
              {showCreateForm ? 'Hide' : 'Show'} Form
            </Button>
          }
        />
        <Collapse in={showCreateForm}>
          <Divider />
          <CardContent>
            <Stack spacing={3}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="First Name"
                  value={createForm.firstName}
                  onChange={(e) => handleCreateFormChange('firstName', e.target.value)}
                  error={!!createErrors.firstName}
                  helperText={createErrors.firstName}
                  fullWidth
                />
                <TextField
                  label="Last Name"
                  value={createForm.lastName}
                  onChange={(e) => handleCreateFormChange('lastName', e.target.value)}
                  error={!!createErrors.lastName}
                  helperText={createErrors.lastName}
                  fullWidth
                />
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Email"
                  type="email"
                  value={createForm.email}
                  onChange={(e) => handleCreateFormChange('email', e.target.value)}
                  error={!!createErrors.email}
                  helperText={createErrors.email}
                  fullWidth
                  required
                />
                <TextField
                  label="Password"
                  type="password"
                  value={createForm.password}
                  onChange={(e) => handleCreateFormChange('password', e.target.value)}
                  error={!!createErrors.password}
                  helperText={createErrors.password}
                  fullWidth
                  required
                />
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <FormControl fullWidth required error={!!createErrors.roleId}>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={createForm.roleId}
                    onChange={(e) => handleCreateFormChange('roleId', e.target.value)}
                    label="Role"
                    displayEmpty
                  >
                    {roles.map((role) => (
                      <MenuItem key={role.id} value={role.id}>
                        {role.roleName}
                      </MenuItem>
                    ))}
                  </Select>
                  {createErrors.roleId && <FormHelperText>{createErrors.roleId}</FormHelperText>}
                </FormControl>

                <FormControl fullWidth required error={!!createErrors.departmentId}>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={createForm.departmentId}
                    onChange={(e) => handleCreateFormChange('departmentId', e.target.value)}
                    label="Department"
                    displayEmpty
                  >
                    {departments.map((dept) => (
                      <MenuItem key={dept.id} value={dept.id}>
                        {dept.departmentName}
                      </MenuItem>
                    ))}
                  </Select>
                  {createErrors.departmentId && <FormHelperText>{createErrors.departmentId}</FormHelperText>}
                </FormControl>
              </Stack>

              <FormControl fullWidth required error={!!createErrors.positionId}>
                <InputLabel>Position</InputLabel>
                <Select
                  value={createForm.positionId}
                  onChange={(e) => handleCreateFormChange('positionId', e.target.value)}
                  label="Position"
                  disabled={!createForm.departmentId}
                  displayEmpty
                >
                  <MenuItem value="">
                    <em>{!createForm.departmentId}</em>
                  </MenuItem>
                  {positions.map((pos) => (
                    <MenuItem key={pos.id} value={pos.id}>
                      {pos.positionName}
                    </MenuItem>
                  ))}
                </Select>
                {createErrors.positionId && <FormHelperText>{createErrors.positionId}</FormHelperText>}
              </FormControl>

              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={() => {
                    setCreateForm({
                      firstName: '',
                      lastName: '',
                      email: '',
                      password: '',
                      roleId: '',
                      departmentId: '',
                      positionId: ''
                    });
                    setCreateErrors({});
                  }}
                  disabled={creating}
                >
                  Reset
                </Button>
                <Button
                  variant="contained"
                  onClick={handleCreateUser}
                  disabled={creating}
                  startIcon={<PlusIcon />}
                >
                  {creating ? 'Creating...' : 'Create User'}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Collapse>
      </Card>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 2 }}>
        <TextField
          label="Search by User Email"
          placeholder="e.g. user@example.com"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') searchByEmail(); }}
          sx={{ width: { xs: '100%', sm: 260 } }}
        />
        <Button variant="contained" onClick={searchByEmail} disabled={searching}>Search</Button>
        <Button variant="text" onClick={clearSearch} disabled={searching || (!filtered && !searchId)}>
          Clear
        </Button>
      </Stack>

      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Position</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Active</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7}>Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={7}>No users</TableCell></TableRow>
            ) : (
              rows.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>{u.firstName} {u.lastName}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.department}</TableCell>
                  <TableCell>{u.position}</TableCell>
                  <TableCell>{roleLabel(u.role)}</TableCell>
                  <TableCell>{u.isActive ? 'Yes' : 'No'}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        size="small"
                        variant="outlined"
                        color={u.isActive ? 'warning' : 'success'}
                        onClick={() => onToggleActive(u)}
                      >
                        {u.isActive ? 'Deactivate' : 'Reactivate'}
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setToast((t) => ({ ...t, open: false }))} severity={toast.sev} sx={{ width: '100%' }}>
          {toast.msg}
        </Alert>
      </Snackbar>
    </>
  );
}