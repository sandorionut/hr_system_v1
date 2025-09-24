'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import type { SxProps } from '@mui/material/styles';
import { CheckIcon } from '@phosphor-icons/react/dist/ssr/Check';
import { XIcon } from '@phosphor-icons/react/dist/ssr/X';
import { TimeFormatter } from '@/utils/time-formatter';

export interface LeaveRequestRow {
  id?: number; 
  startDay: string;    
  endDay: string;     
  days: number;
  reason?: string;
  status: string;
  dateOfRequest: string;
  employeeName?: string;
  employeeEmail?: string;
  userId?: number;
}

export interface LeaveRequestsTableProps {
  rows: LeaveRequestRow[];
  count?: number;
  page?: number;
  rowsPerPage?: number;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  sx?: SxProps;
  isManagerView?: boolean;
  onApprove?: (requestId: number) => void;
  onReject?: (requestId: number) => void;
  processing?: number | null;
}

export function LeaveRequestsTable({
  rows,
  count = rows.length,
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  sx,
  isManagerView = false,
  onApprove,
  onReject,
  processing,
}: LeaveRequestsTableProps): React.JSX.Element {
  const pagedRows = React.useMemo(() => {
    const start = page * rowsPerPage;
    return rows.slice(start, start + rowsPerPage);
  }, [rows, page, rowsPerPage]);

  const handleApprove = (requestId: number) => {
    if (onApprove && requestId) {
      onApprove(requestId);
    }
  };

  const handleReject = (requestId: number) => {
    if (onReject && requestId) {
      onReject(requestId);
    }
  };

  return (
    <Card sx={sx}>
      <Box sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              {isManagerView && <TableCell>Employee</TableCell>}
              <TableCell>Period</TableCell>
              <TableCell align="right">Days</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Requested</TableCell>
              {isManagerView && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedRows.map((row, index) => {
              const periodLabel = `${TimeFormatter.formatDate(row.startDay)} → ${TimeFormatter.formatDate(row.endDay)}`;
              const isPending = row.status?.toLowerCase() === 'pending';
              const isProcessing = processing === row.id;

              return (
                <TableRow hover key={row.id || `${row.startDay}-${row.endDay}-${index}`}>
                  {isManagerView && (
                    <TableCell>
                      <Stack>
                        <Typography variant="body2" fontWeight="medium">
                          {row.employeeName || 'Unknown Employee'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.employeeEmail}
                        </Typography>
                      </Stack>
                    </TableCell>
                  )}

                  <TableCell>
                    <Typography variant="subtitle2">{periodLabel}</Typography>
                  </TableCell>

                  <TableCell align="right">
                    <Typography variant="subtitle2">{row.days}</Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">
                      {row.reason && row.reason.trim().length > 0 ? row.reason : '—'}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    {renderStatusBadge(row.status)}
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">
                      {TimeFormatter.formatDate(row.dateOfRequest)}
                    </Typography>
                  </TableCell>

                  {isManagerView && (
                    <TableCell align="right">
                      {isPending ? (
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={isProcessing ? <CircularProgress size={16} color="inherit" /> : <CheckIcon />}
                            onClick={() => handleApprove(row.id!)}
                            disabled={isProcessing || !row.id}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={isProcessing ? <CircularProgress size={16} color="inherit" /> : <XIcon />}
                            onClick={() => handleReject(row.id!)}
                            disabled={isProcessing || !row.id}
                          >
                            Reject
                          </Button>
                        </Stack>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          {row.status}
                        </Typography>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}

            {pagedRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={isManagerView ? 7 : 5}>
                  <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                    {isManagerView ? 'No department leave requests found.' : 'No leave requests yet.'}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
      <Divider />
      <TablePagination
        component="div"
        count={count}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, newPage) => onPageChange?.(newPage)}
        onRowsPerPageChange={(e) => onRowsPerPageChange?.(parseInt(e.target.value, 10))}
        rowsPerPageOptions={[5, 10, 25]}
      />
    </Card>
  );
}

function renderStatusBadge(status: string): React.ReactNode {
  let backgroundColor: string;
  let color: string;
  
  switch (status?.toLowerCase()) {
    case 'approved':
      backgroundColor = '#e8f5e8';
      color = '#2e7d32';
      break;
    case 'rejected':
      backgroundColor = '#ffebee';
      color = '#c62828';
      break;
    case 'pending':
      backgroundColor = '#fff3e0';
      color = '#ef6c00';
      break;
    default:
      backgroundColor = '#f5f5f5';
      color = '#757575';
      break;
  }

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: 1,
        py: 0.5,
        borderRadius: 1,
        backgroundColor,
        color,
        fontSize: '0.75rem',
        fontWeight: 500,
        textTransform: 'capitalize',
      }}
    >
      {status || 'Unknown'}
    </Box>
  );
}