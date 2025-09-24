import axios from 'axios';
import { APP } from '@/config/app';

export interface CreateLeaveRequestParams {
  startDay: string;
  endDay: string;
  reason?: string;
}

export interface LeaveRequest {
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

export class LeaveService {
  private getAuthHeaders(token: string) {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  private isAdmin(roleName?: string): boolean {
    return roleName === 'Admin';
  }

  private isManager(roleName?: string): boolean {
    return roleName === 'Manager';
  }

  async getMyLeaveRequests(token: string, roleName?: string): Promise<LeaveRequest[]> {
    if (this.isAdmin(roleName)) {
      return []; 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/LeaveRequest/me/leave-requests`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data || [];
    } 
    catch (error: any) {
      throw error;
    }
  }

  async getDepartmentLeaveRequests(token: string, roleName?: string): Promise<LeaveRequest[]> {
    if (!this.isManager(roleName)) {
      return []; 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/LeaveRequest/department/leave-requests`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data || [];
    } 
    catch (error: any) {
      throw error;
    }
  }

  async createLeaveRequest(token: string, params: CreateLeaveRequestParams, roleName?: string): Promise<string> {
    if (this.isAdmin(roleName)) {
      throw new Error('Admin users cannot create leave requests');
    }
    
    try {
      const response = await axios.post(`${APP.API_BASE}/LeaveRequest/me/create-new-leave-request`, params, {
        headers: this.getAuthHeaders(token)
      });
      return response.data;
    } 
    catch (error: any) {
      throw error;
    }
  }

  async approveLeaveRequest(token: string, requestId: number): Promise<string> {
    try {
      const response = await axios.put(`${APP.API_BASE}/LeaveRequest/approve-leave-request/${requestId}`, {}, {
        headers: this.getAuthHeaders(token)
      });
      return response.data || 'Leave request approved.';
    } 
    catch (error: any) {
      throw error;
    }
  }

  async rejectLeaveRequest(token: string, requestId: number): Promise<string> {
    try {
      const response = await axios.put(`${APP.API_BASE}/LeaveRequest/reject-leave-request/${requestId}`, {}, {
        headers: this.getAuthHeaders(token)
      });
      return response.data || 'Leave request rejected.';
    } 
    catch (error: any) {
      throw error;
    }
  }
}

export const leaveService = new LeaveService();