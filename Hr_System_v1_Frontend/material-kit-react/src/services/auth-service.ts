'use client';

import axios from 'axios';
import type { User } from '@/types/user';
import { APP } from '@/config/app';

export interface SignInParams {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

interface Role {
  id: number;
  roleName: string;
}

export class AuthService {
  private rolesCache: Role[] | null = null;
  private rolesCacheExpiry: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000;


  async signIn(params: SignInParams): Promise<AuthResponse> {
    const response = await axios.post(`${APP.API_BASE}/Auth/login`, params, {
      headers: { "Content-Type": "application/json" },
    });

    return response.data;
  }

  private async getRoles(token: string): Promise<Role[]> {
    const now = Date.now();
    if (this.rolesCache && now < this.rolesCacheExpiry) {
      return this.rolesCache;
    }

    try {
      const response = await axios.get(`${APP.API_BASE}/Admin/roles`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const roles: Role[] = response.data || [];
      this.rolesCache = roles;
      this.rolesCacheExpiry = now + this.CACHE_DURATION;
      return roles;
    } 
    catch (error) {
      this.rolesCache = [];
      this.rolesCacheExpiry = 0;
      return [];
    }
  }

  private getRoleNameById(roleId: number, roles: Role[]): string {
    const role = roles.find(r => r.id === roleId);
    return role ? role.roleName : `Role${roleId}`;
  }

  async getUser(token: string): Promise<any> {
    const [userResponse, roles] = await Promise.all([
      axios.get(`${APP.API_BASE}/User/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }),
      this.getRoles(token)
    ]);

    const userData = userResponse.data;
    const roleName = this.getRoleNameById(userData.roleId, roles);

  
    return {
      id: userData.id?.toString(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      department: userData.department,
      position: userData.position,
      roleId: userData.roleId,
      roleName: roleName,
      isActive: userData.isActive
    };
  }

  async getCurrentUser(): Promise<{ data?: User | null; error?: string }> {
    const token = typeof window !== 'undefined' ? localStorage.getItem(APP.TOKEN_KEY) : null;
      
    if (!token) return { data: null };

    try {
      const userData = await this.getUser(token);
      return { data: userData };
    } 
    catch (err) {
      return { data: null };
    }
  }

  async signOut(): Promise<{ error?: string }> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(APP.TOKEN_KEY);
    }

    this.rolesCache = null;
    this.rolesCacheExpiry = 0;

    return {};
  }

  getToken(): string | null {
    return typeof window !== 'undefined' ? localStorage.getItem(APP.TOKEN_KEY) : null;
  }

  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(APP.TOKEN_KEY, token);
    }
  }

  removeToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(APP.TOKEN_KEY);
    }
  }
}

export const authService = new AuthService();

export const authClient = {
  getUser: () => authService.getCurrentUser(),
  signOut: () => authService.signOut()
};