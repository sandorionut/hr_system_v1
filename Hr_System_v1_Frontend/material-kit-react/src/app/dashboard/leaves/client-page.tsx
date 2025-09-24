'use client';

import * as React from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { LeaveRequestsTable } from '@/components/dashboard/leaves/leave-requests-table';
import { useLeaves } from '@/hooks/use-leaves';
import { useLeaveDialog } from '@/hooks/use-leave-dialog';
import { useUser } from '@/hooks/use-user';

function NewLeaveRequestDialog({
  open,
  onClose,
  onSubmitted,
  isAdmin,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => Promise<void>;
  isAdmin: boolean;
}) {
  const { createLeaveRequest } = useLeaves();
  
  const {
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    reason,
    setReason,
    submitting,
    error,
    reset,
    submit
  } = useLeaveDialog(onSubmitted);

  const handleClose = () => {
    if (!submitting) {
      reset();
      onClose();
    }
  };

  const handleSubmit = () => {
    if (isAdmin) {
      return; 
    }
    submit(createLeaveRequest);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>New Leave Request</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          
          {isAdmin && (
            <Alert severity="info">
              Admin users cannot create leave requests.
            </Alert>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="From"
              type="date"
              fullWidth
              disabled={isAdmin}
              slotProps={{ 
                inputLabel: { shrink: true },
                htmlInput: { min: today }
              }}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <TextField
              label="To"
              type="date"
              fullWidth
              disabled={isAdmin}
              slotProps={{ 
                inputLabel: { shrink: true },
                htmlInput: { min: today }
              }}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </Stack>

          <TextField
            label="Reason (optional, max 50 characters)"
            fullWidth
            multiline
            minRows={3}
            disabled={isAdmin}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            helperText={`${reason.length}/50 characters`}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={submitting} color="inherit">
          Close
        </Button>
        <Button 
          onClick={handleSubmit} 
          disabled={submitting || isAdmin} 
          variant="contained"
        >
          {submitting ? 'Submitting…' : 'Submit'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function ClientLeaveRequestsPage(): React.JSX.Element {
  const {
    leaves,
    departmentRequests,
    fetchLeaves,
    approveRequest,
    rejectRequest,
    processing,
    error,
    isAdmin,
    isManager,
    isEmployee
  } = useLeaves();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [snackbar, setSnackbar] = React.useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const handleLeaveSubmitted = React.useCallback(async () => {
    await fetchLeaves();
    setDialogOpen(false);
    setSnackbar({
      open: true,
      message: 'Leave request submitted successfully!',
      severity: 'success'
    });
  }, [fetchLeaves]);

  const handleApprove = async (requestId: number) => {
    const success = await approveRequest(requestId);
    if (success) {
      setSnackbar({
        open: true,
        message: 'Leave request approved successfully!',
        severity: 'success'
      });
    }
  };

  const handleReject = async (requestId: number) => {
    const success = await rejectRequest(requestId);
    if (success) {
      setSnackbar({
        open: true,
        message: 'Leave request rejected successfully!',
        severity: 'success'
      });
    }
  };

  const displayData = isManager ? departmentRequests : leaves;
  const pageTitle = isManager ? 'Department Leave Requests' : 'My Leave Requests';
  const pageSubtitle = isManager 
    ? 'Manage leave requests from your department employees' 
    : 'Request time off and view your leave history';

  return (
    <Stack spacing={3}>
      {isAdmin && (
        <Alert severity="info">
          Admin users cannot create or view leave requests. This feature is only available for employees and managers.
        </Alert>
      )}

      {error && (
        <Alert severity="error">
          {error}
        </Alert>
      )}

      <Stack direction="row" spacing={3}>
        <Stack spacing={1} sx={{ flex: '1 1 auto' }}>
          <Typography variant="h4">{pageTitle}</Typography>
          <Typography color="text.secondary" variant="body1">
            {pageSubtitle}
          </Typography>
        </Stack>
        <div>
          {isEmployee && (
            <Button
              startIcon={<PlusIcon fontSize="var(--icon-fontSize-md)" />}
              variant="contained"
              onClick={() => setDialogOpen(true)}
            >
              New Request
            </Button>
          )}
        </div>
      </Stack>

      {!isAdmin && (
        <LeaveRequestsTable
          rows={displayData}
          count={displayData.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(p) => setPage(p)}
          onRowsPerPageChange={(rpp) => {
            setRowsPerPage(rpp);
            setPage(0);
          }}
          isManagerView={isManager}
          onApprove={handleApprove}
          onReject={handleReject}
          processing={processing}
        />
      )}
      
      {isEmployee && (
        <NewLeaveRequestDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSubmitted={handleLeaveSubmitted}
          isAdmin={isAdmin}
        />
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}