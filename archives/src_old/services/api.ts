import axios from "axios";

// simple axios instance for backend API
const API = axios.create({
  baseURL: "http://localhost:5000",
});

export default API;

// supabase api helper moved from monolithic file

export class SupabaseClient {
  url: string;
  key: string;
  authToken: string | null;

  constructor(url: string, key: string) {
    this.url = url;
    this.key = key;
    this.authToken = localStorage.getItem('supabase_auth_token');
  }

  private async request(endpoint: string, options: any = {}) {
    const headers: any = {
      apikey: this.key,
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.url}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();
    if (!response.ok) {
      return { data: null, error: data };
    }

    return { data, error: null };
  }

  async signInWithGoogle() {
    window.location.href = `${this.url}/auth/v1/authorize?provider=google&redirect_to=${window.location.origin}`;
  }

  async signInWithPhone(phone: string) {
    return this.request('/auth/v1/otp', {
      method: 'POST',
      body: JSON.stringify({ phone })
    });
  }

  async verifyOTP(phone: string, token: string) {
    const { data, error } = await this.request('/auth/v1/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, token, type: 'sms' })
    });

    if (data?.access_token) {
      this.authToken = data.access_token;
      localStorage.setItem('supabase_auth_token', data.access_token);
    }

    return { data, error };
  }

  async signOut() {
    localStorage.removeItem('supabase_auth_token');
    this.authToken = null;
  }

  async getLatestSensorData(deviceId: string) {
    const { data, error } = await this.request(
      `/rest/v1/sensor_readings?device_id=eq.${deviceId}&order=timestamp.desc&limit=1`,
      { method: 'GET' }
    );

    if (error) return { data: null, error };
    return { data: data?.[0] || null, error: null };
  }

  async saveFarmerProfile(userId: string, profileData: any) {
    const { data, error } = await this.request('/rest/v1/farmer_profiles', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        user_id: userId,
        ...profileData,
        updated_at: new Date().toISOString()
      })
    });
    return { data, error };
  }
}

// can create a default instance later with env variables
