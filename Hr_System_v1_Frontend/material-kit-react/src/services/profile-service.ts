import axios from 'axios';
import { APP } from '@/config/app';

export type ProfileForm = {
  firstName: string;
  lastName: string;
  email: string;
  department?: string;
  position?: string;
};

export class ProfileService {
  private getAuthHeaders(token: string) {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  private isAdmin(roleName?: string): boolean {
    return roleName === 'Admin';
  }

  async getProfile(token: string): Promise<ProfileForm> {
    const response = await axios.get(`${APP.API_BASE}/User/me`, {
      headers: this.getAuthHeaders(token)
    });
    return response.data;
  }

  async updateProfile(token: string, profile: ProfileForm, roleName?: string): Promise<void> {
    let requestBody: any;

    if (this.isAdmin(roleName)) {
      requestBody = {
        email: profile.email,
        firstName: "",
        lastName: ""
      };
    } 
    else {
      requestBody = {
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        email: profile.email || "",
        department: profile.department || "",
        position: profile.position || ""
      };
    }

    try {
      const response = await axios.put(`${APP.API_BASE}/User/me/change-account-details`, requestBody, {
        headers: this.getAuthHeaders(token)
      });
      return response.data || 'Profile updated successfully';
    } 
    catch (error: any) {
      throw error;
    }
  }
}

export const profileService = new ProfileService();