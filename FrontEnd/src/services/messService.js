import axiosInstance from '../api/axiosInstance.js';

export async function createMess(name) {
  const response = await axiosInstance.post('/messes', { name });
  return response.data.data.mess;
}

export async function getMyMess() {
  const response = await axiosInstance.get('/messes/mine');
  return response.data.data.mess;
}

export async function updateMyMess(updates) {
  const response = await axiosInstance.patch('/messes/mine', updates);
  return response.data.data.mess;
}

export async function regenerateInviteCode() {
  const response = await axiosInstance.post('/messes/mine/invite-code/regenerate');
  return response.data.data.mess;
}
