import axios from 'axios';
import { clearAuthToken, getAuthToken } from '../utils/authToken.js';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const requestUrl = error.config?.url || '';
    const isAuthSubmission = /\/auth\/(login|register)(?:\?|$)/.test(requestUrl);

    if (status === 401 && !isAuthSubmission) {
      clearAuthToken();
      window.dispatchEvent(new Event('tiffinsync:unauthorized'));
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }

    return Promise.reject({
      message: error.response?.data?.message || 'Unable to reach the server.',
      status,
      details: error.response?.data?.details,
    });
  },
);

export default axiosInstance;
