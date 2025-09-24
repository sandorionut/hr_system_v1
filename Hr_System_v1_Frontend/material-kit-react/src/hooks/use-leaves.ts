import * as React from 'react';
import { leaveService, type CreateLeaveRequestParams, type LeaveRequest } from '@/services/leave-service';
import { authService } from '@/services/auth-service';
import { pickErrorMessage } from '@/utils/error-handler';
import { useUser } from '@/hooks/use-user';

export function useLeaves() {
  const { user } = useUser();
  const [leaves, setLeaves] = React.useState<LeaveRequest[]>([]);
  const [departmentRequests, setDepartmentRequests] = React.useState<LeaveRequest[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);
  const [processing, setProcessing] = React.useState<number | null>(null);

  const isAdmin = user?.roleName === 'Admin';
  const isManager = user?.roleName === 'Manager';
  const isEmployee = user?.roleName === 'Employee';

  const fetchLeaves = React.useCallback(async () => {
    if (isAdmin) return;
    
    try {
      setLoading(true);
      setError(null);
      const token = authService.getToken();
      if (!token) return;

      const data = await leaveService.getMyLeaveRequests(token, user?.roleName);
      setLeaves(data);
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch leave requests.');
      setError(msg);
    } 
    finally {
      setLoading(false);
    }
  }, [user?.roleName, isAdmin]);

  const fetchDepartmentRequests = React.useCallback(async () => {
    if (!isManager) return;
    
    try {
      setLoading(true);
      setError(null);
      const token = authService.getToken();
      if (!token) return;

      const data = await leaveService.getDepartmentLeaveRequests(token, user?.roleName);
      setDepartmentRequests(data);
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch department leave requests.');
      setError(msg);
    } 
    finally {
      setLoading(false);
    }
  }, [user?.roleName, isManager]);

  const createLeaveRequest = React.useCallback(async (params: CreateLeaveRequestParams): Promise<string> => {
    const token = authService.getToken();
    if (!token) throw new Error('No token found');

    const result = await leaveService.createLeaveRequest(token, params, user?.roleName
    );
    return result;
  }, [user?.roleName]);

  const approveRequest = React.useCallback(async (requestId: number): Promise<boolean> => {
    const token = authService.getToken();
    if (!token) return false;

    setProcessing(requestId);
    setError(null);

    try {
      await leaveService.approveLeaveRequest(token, requestId);
      
      setDepartmentRequests(prev => 
        prev.map(req => 
          req.id === requestId 
            ? { ...req, status: 'Approved' }
            : req
        )
      );
      
      return true;
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to approve leave request.');
      setError(msg);
      return false;
    } 
    finally {
      setProcessing(null);
    }
  }, []);

  const rejectRequest = React.useCallback(async (requestId: number): Promise<boolean> => {
    const token = authService.getToken();
    if (!token) return false;

    setProcessing(requestId);
    setError(null);

    try {
      await leaveService.rejectLeaveRequest(token, requestId);
      
      setDepartmentRequests(prev => 
        prev.map(req => 
          req.id === requestId 
            ? { ...req, status: 'Rejected' }
            : req
        )
      );
      
      return true;
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to reject leave request.');
      setError(msg);
      return false;
    } 
    finally {
      setProcessing(null);
    }
  }, []);

  React.useEffect(() => {
    if (user !== undefined) {
      if (isEmployee) {
        fetchLeaves();
      } 
      else if (isManager) {
        fetchDepartmentRequests();
      }
    }
  }, [fetchLeaves, fetchDepartmentRequests, user, isEmployee, isManager]);

  return {
    leaves,
    departmentRequests,
    loading,
    error,
    processing,
    fetchLeaves,
    fetchDepartmentRequests,
    createLeaveRequest,
    approveRequest,
    rejectRequest,
    isAdmin,
    isManager,
    isEmployee
  };
}