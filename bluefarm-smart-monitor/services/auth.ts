import { authAPI } from './api';
import { FarmerUser } from '../types';

const TOKEN_KEY = 'bf_token';
const USER_KEY = 'bf_user';

function setSession(token: string, user: FarmerUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export const authService = {
  async login(phone: string, password: string) {
    const response = await authAPI.login(phone, password);
    setSession(response.token, response.user);
    return response.user;
  },

  async register(payload: {
    name: string;
    phone: string;
    password: string;
    state: string;
    region: string;
    primary_fish: string;
  }) {
    const response = await authAPI.register(payload);
    setSession(response.token, response.user);
    return response.user;
  },

  async getCurrentUser() {
    const response = await authAPI.me();
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    return response.user;
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.assign('/login');
  },

  isAuthenticated() {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  getUser(): FarmerUser | null {
    const user = localStorage.getItem(USER_KEY);
    if (!user) return null;
    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  },
};
