import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';
    if (error.response?.status !== 404) {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export const membersApi = {
  getAll: (params) => api.get('/members', { params }),
  getById: (id) => api.get(`/members/${id}`),
  create: (data) => api.post('/members', data),
  update: (id, data) => api.put(`/members/${id}`, data),
  delete: (id) => api.delete(`/members/${id}`),
};

export const donationsApi = {
  getAll: (params) => api.get('/donations', { params }),
  getMonthly: (year, month) => api.get(`/donations/monthly/${year}/${month}`),
  getRankings: (year) => api.get(`/donations/rankings/${year}`),
  create: (data) => api.post('/donations', data),
  update: (id, data) => api.put(`/donations/${id}`, data),
};

export const welfareApi = {
  getAll: (params) => api.get('/welfare', { params }),
  create: (data) => api.post('/welfare', data),
  update: (id, data) => api.put(`/welfare/${id}`, data),
  delete: (id) => api.delete(`/welfare/${id}`),
};

export const dashboardApi = {
  getSummary: (year) => api.get('/dashboard/summary', { params: { year } }),
  getDonorActivity: (year) => api.get('/dashboard/donor-activity', { params: { year } }),
  getFinancial: (year) => api.get('/dashboard/financial', { params: { year } }),
  updateFinancial: (year, data) => api.put(`/dashboard/financial/${year}`, data),
};

export default api;
