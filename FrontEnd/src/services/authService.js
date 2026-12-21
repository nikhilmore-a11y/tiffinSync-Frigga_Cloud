import axiosInstance from '../api/axiosInstance.js';

export async function login(credentials) {
  const response = await axiosInstance.post('/auth/login', credentials);
  return response.data.data;
}

export async function register(details) {
  const response = await axiosInstance.post('/auth/register', details);
  return response.data.data;
}

export async function getMe() {
  const response = await axiosInstance.get('/auth/me');
  return response.data.data.user;
}
