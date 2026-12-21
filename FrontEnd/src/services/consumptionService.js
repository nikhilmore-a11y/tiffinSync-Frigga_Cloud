import axiosInstance from '../api/axiosInstance.js';

export async function createConsumptionBulk(records) {
  const response = await axiosInstance.post('/consumption/bulk', {
    records: records.map((record) => ({ ...record, status: record.status.toUpperCase() })),
  });
  return response.data.data;
}

export async function getConsumption(filters) {
  const response = await axiosInstance.get('/consumption', { params: filters });
  return response.data.data.records;
}

export async function updateConsumption(id, status) {
  const response = await axiosInstance.patch(`/consumption/${id}`, {
    status: status.toUpperCase(),
  });
  return response.data.data.record;
}
