import axios from 'axios';
import { AISpeed, FarmerUser } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bf_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bf_token');
      localStorage.removeItem('bf_user');
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

function unwrapError(error: any): Error {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    'Request failed';
  return new Error(message);
}

export interface AuthResponse {
  token: string;
  user: FarmerUser;
}

export const authAPI = {
  async login(phone: string, password: string): Promise<AuthResponse> {
    try {
      const { data } = await api.post('/auth/login', { phone, password });
      return data;
    } catch (error) {
      throw unwrapError(error);
    }
  },

  async register(payload: {
    name: string;
    phone: string;
    password: string;
    state: string;
    region: string;
    primary_fish: string;
  }): Promise<AuthResponse> {
    try {
      const { data } = await api.post('/auth/register', payload);
      return data;
    } catch (error) {
      throw unwrapError(error);
    }
  },

  async me(): Promise<{ user: FarmerUser }> {
    try {
      const { data } = await api.get('/auth/me');
      return data;
    } catch (error) {
      throw unwrapError(error);
    }
  },
};

export const sensorAPI = {
  async getLatest(pondId?: number) {
    const query = pondId ? `?pond_id=${pondId}` : '';
    const { data } = await api.get(`/sensors/latest${query}`);
    return data;
  },

  async getHistory(sensorId: string, range: '24h' | '7d' | '30d' = '24h', pondId?: number) {
    const params = new URLSearchParams({ sensor_id: sensorId, range });
    if (pondId) params.set('pond_id', String(pondId));
    const { data } = await api.get(`/sensors/history?${params.toString()}`);
    return data;
  },

  async addReading(payload: {
    sensor_id: string;
    value: number;
    unit?: string;
    pond_id?: number | null;
    recorded_at?: string | null;
  }) {
    const { data } = await api.post('/sensors/readings', payload);
    return data;
  },
};

export const marketAPI = {
  async getPrices(region?: string) {
    const query = region ? `?region=${encodeURIComponent(region)}` : '';
    const { data } = await api.get(`/market/prices${query}`);
    return data;
  },
};

export const aiAPI = {
  async advisor(message: string, speed: AISpeed) {
    const { data } = await api.post('/ai/advisor', { message, speed });
    return data;
  },

  async diagnosis(imageBase64: string, mimeType: string, prompt?: string) {
    const { data } = await api.post('/ai/diagnosis', { imageBase64, mimeType, prompt });
    return data;
  },

  async generator(prompt: string, aspectRatio: string) {
    const { data } = await api.post('/ai/generator', { prompt, aspectRatio });
    return data;
  },

  async marketEnrich(region: string) {
    const { data } = await api.post('/ai/market-enrich', { region });
    return data;
  },
};
