import axios from "axios";

// simple axios instance for backend API
const API = axios.create({
  baseURL: "http://localhost:5000",
});

// attach token automatically if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    // headers can be AxiosHeaders or plain object; cast to any to avoid
    // TypeScript complaints while still setting Authorization.
    const headers: any = config.headers || {};
    headers["Authorization"] = `Bearer ${token}`;
    config.headers = headers;
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      // clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export default API;

// the old SupabaseClient class has been moved to /archives for reference, since
// the app now uses our own Express backend. Remove if you no longer need it.

// can create a default instance later with env variables
