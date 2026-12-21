import axiosInstance from '../api/axiosInstance.js';

export async function getMealSchedules() {
  const response = await axiosInstance.get('/meals/schedule');
  return response.data.data;
}

export async function saveMealSchedule(mealType, schedule) {
  const response = await axiosInstance.put(`/meals/schedule/${mealType}`, schedule);
  return response.data.data.schedule;
}

export async function getUpcomingMeals(days = 7) {
  const response = await axiosInstance.get('/meals/upcoming', { params: { days } });
  return response.data.data;
}

export async function setMealResponse(date, mealType, status) {
  const response = await axiosInstance.put(`/meals/responses/${date}/${mealType}`, {
    status: status.toUpperCase(),
  });
  return response.data.data;
}

export async function getMealResponseHistory(from, to) {
  const response = await axiosInstance.get('/meals/responses/history', { params: { from, to } });
  return response.data.data;
}

export async function getVendorHeadcount(date) {
  const response = await axiosInstance.get('/vendor/headcount', {
    params: date ? { date } : {},
  });
  return response.data.data;
}

export async function getVendorMealStudents(date, mealType) {
  const response = await axiosInstance.get(`/vendor/meals/${date}/${mealType}/students`);
  return response.data.data.students;
}
