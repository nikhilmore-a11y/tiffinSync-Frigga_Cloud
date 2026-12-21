import axiosInstance from '../api/axiosInstance.js';

export async function getStudentBilling(month) {
  const response = await axiosInstance.get('/billing/me', {
    params: month ? { month } : {},
  });
  return response.data.data.billing;
}

export async function getVendorBilling(month) {
  const response = await axiosInstance.get('/billing/vendor', {
    params: month ? { month } : {},
  });
  return response.data.data.billing;
}
