import axios from 'axios';
import { APP } from '@/config/app';

export interface ChangePasswordParams {
  newPassword: string;
  confirmPassword: string;
}

export class PasswordService {
  private getAuthHeaders(token: string) {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  async changePassword(token: string, params: ChangePasswordParams): Promise<void> {
    await axios.put(`${APP.API_BASE}/User/me/change-password`, params, {
      headers: this.getAuthHeaders(token)
    });
  }
}

export const passwordService = new PasswordService();