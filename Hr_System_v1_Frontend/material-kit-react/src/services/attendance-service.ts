import axios from 'axios';
import { APP } from '@/config/app';
import { pickErrorMessage } from '@/utils/error-handler';

export interface TodaySession {
  clockIn: string;       
  clockOut?: string | null;
  minutesWorked?: number | null;
}

export interface WeeklyProgress {
  progressPct: number;
  hoursWorked: number;
  hoursGoal: number;
}

export class AttendanceService {
  private getAuthHeaders(token: string) {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  private isAdmin(roleName?: string): boolean {
    return roleName === 'Admin';
  }

  async getTodayHours(token: string, roleName?: string): Promise<number> {    
    if (this.isAdmin(roleName)) {
      return 0; 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Attendance/me/hours-worked-today`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data;
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch today\'s hours.');
      throw new Error(msg);
    }
  }

  async getTodaySessions(token: string, roleName?: string): Promise<TodaySession[]> {
    if (this.isAdmin(roleName)) {
      return []; 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Attendance/me/today-attendance`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data || [];
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch today\'s sessions.');
      throw new Error(msg);
    }
  }

  async clockIn(token: string, roleName?: string): Promise<void> {
    if (this.isAdmin(roleName)) {
      throw new Error('Admin users cannot clock in/out');
    }

    try {
      await axios.post(`${APP.API_BASE}/Attendance/me/clock-in`, {}, {
        headers: this.getAuthHeaders(token)
      });
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to clock in.');
      throw new Error(msg);
    }
  }

  async clockOut(token: string, roleName?: string): Promise<void> {
    if (this.isAdmin(roleName)) {
      throw new Error('Admin users cannot clock in/out');
    }

    try {
      await axios.post(`${APP.API_BASE}/Attendance/me/clock-out`, {}, {
        headers: this.getAuthHeaders(token)
      });
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to clock out.');
      throw new Error(msg);
    }
  }

  async getThisMonthHours(token: string, roleName?: string): Promise<number> {
    if (this.isAdmin(roleName)) {
      return 0; 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Attendance/me/hours-worked-this-month`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data;
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch this month\'s hours.');
      throw new Error(msg);
    }
  }

  async getThisWeekHours(token: string, roleName?: string): Promise<number> {
    if (this.isAdmin(roleName)) {
      return 0; 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Attendance/me/hours-worked-this-week`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data;
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch this week\'s hours.');
      throw new Error(msg);
    }
  }

  async getWeeklyProgress(token: string, roleName?: string): Promise<WeeklyProgress> {
    if (this.isAdmin(roleName)) {
      return {
        progressPct: 0,
        hoursWorked: 0,
        hoursGoal: 40
      };
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Attendance/me/progress-percentage`, {
        headers: this.getAuthHeaders(token)
      });
      const progressPct: number = response.data;
      const hoursGoal = 40; 
      const hoursWorked = (progressPct / 100) * hoursGoal;
      
      return {
        progressPct,
        hoursWorked: Math.ceil(hoursWorked * 10) / 10,
        hoursGoal
      };
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch weekly progress.');
      throw new Error(msg);
    }
  }

  async getWeeklyHoursChart(token: string, roleName?: string): Promise<number[]> {
    if (this.isAdmin(roleName)) {
      return new Array(7).fill(0); 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Attendance/me/last-week-hours-overview`, {
        headers: this.getAuthHeaders(token)
      });
      const hoursArray: number[] = response.data;
      return hoursArray.length === 7 ? hoursArray : new Array(7).fill(0);
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch weekly hours chart data.');
      throw new Error(msg);
    }
  }

  async getWorkedDaysThisWeek(token: string, roleName?: string): Promise<number> {
    if (this.isAdmin(roleName)) {
      return 0; 
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Attendance/me/worked-days`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data;
    } 
    catch (error: any) {
      const { msg } = pickErrorMessage(error?.response?.data, 'Failed to fetch worked days this week.');
      throw new Error(msg);
    }
  }
}

export const attendanceService = new AttendanceService();