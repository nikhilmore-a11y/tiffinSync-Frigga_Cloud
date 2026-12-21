import axiosInstance from '../api/axiosInstance.js';

export async function joinMess(inviteCode) {
  const response = await axiosInstance.post('/subscriptions/join', { inviteCode });
  return response.data.data.subscription;
}

export async function getMySubscription() {
  const response = await axiosInstance.get('/subscriptions/mine');
  return response.data.data.subscription;
}

export async function cancelMySubscription() {
  const response = await axiosInstance.delete('/subscriptions/mine');
  return response.data.data.subscription;
}
