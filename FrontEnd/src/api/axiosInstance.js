import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// STAGE 2: add the bearer token to request headers here.
axiosInstance.interceptors.request.use((config) => config);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject({
    message: error.response?.data?.message || 'Unable to reach the server.',
    status: error.response?.status || 0,
  }),
);

export default axiosInstance;
