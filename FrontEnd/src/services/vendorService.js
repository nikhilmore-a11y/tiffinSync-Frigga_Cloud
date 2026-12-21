import axiosInstance from '../api/axiosInstance.js';

export async function getStudents() {
  const response = await axiosInstance.get('/vendor/students');
  return response.data.data.students;
}

export async function removeStudent(subscriptionId) {
  const response = await axiosInstance.delete(`/vendor/students/${subscriptionId}`);
  return response.data.data;
}
