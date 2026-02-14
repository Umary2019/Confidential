import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/update-password', data),
  logout: () => api.post('/auth/logout'),
};

// Services API
export const servicesAPI = {
  getAll: (params) => api.get('/services', { params }),
  getOne: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
  getCategories: () => api.get('/services/categories'),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getOne: (id) => api.get(`/transactions/${id}`),
  getToday: () => api.get('/transactions/today'),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
};

// Reports API
export const reportsAPI = {
  getSummary: (params) => api.get('/reports/summary', { params }),
  getDaily: (params) => api.get('/reports/daily', { params }),
  getTrends: (params) => api.get('/reports/trends', { params }),
  exportPDF: (params) => api.get('/reports/export/pdf', { 
    params, 
    responseType: 'blob' 
  }),
  exportCSV: (params) => api.get('/reports/export/csv', { 
    params, 
    responseType: 'blob' 
  }),
  getReceipt: (id) => api.get(`/reports/receipt/${id}`, { 
    responseType: 'blob' 
  }),
};

// Users API
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  getStats: (id) => api.get(`/users/stats/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Settings API
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};

// Advanced Auth API
export const advancedAuthAPI = {
  forgotPassword: (email) => api.post('/auth/advanced/forgot-password', { email }),
  resetPassword: (token, newPassword, confirmPassword) => 
    api.post('/auth/advanced/reset-password', { token, newPassword, confirmPassword }),
  setup2FA: (method) => api.post('/auth/advanced/2fa/setup', { method }),
  verify2FASetup: (code, method) => api.post('/auth/advanced/2fa/verify-setup', { code, method }),
  send2FACode: (email) => api.post('/auth/advanced/2fa/send-code', { email }),
  verify2FACode: (email, code) => api.post('/auth/advanced/2fa/verify-code', { email, code }),
  disable2FA: () => api.post('/auth/advanced/2fa/disable'),
  rememberMe: () => api.post('/auth/advanced/remember-me'),
};

// Customers API
export const customersAPI = {
  getAll: (params) => api.get('/customers', { params }),
  getOne: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
  getStats: () => api.get('/customers/stats/overview'),
  updateLoyalty: (id, points, operation = 'add') => 
    api.put(`/customers/${id}/loyalty`, { points, operation }),
};

// Inventory API
export const inventoryAPI = {
  getAll: (params) => api.get('/inventory', { params }),
  getOne: (id) => api.get(`/inventory/${id}`),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  delete: (id) => api.delete(`/inventory/${id}`),
  adjustStock: (id, quantity, reason) => 
    api.put(`/inventory/${id}/adjust-stock`, { quantity, reason }),
  getLowStock: () => api.get('/inventory/low-stock'),
};

// Invoices API
export const invoicesAPI = {
  getAll: (params) => api.get('/invoices', { params }),
  getOne: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  send: (id) => api.post(`/invoices/${id}/send`),
  markPaid: (id, paymentMethod) => api.post(`/invoices/${id}/mark-paid`, { paymentMethod }),
  delete: (id) => api.delete(`/invoices/${id}`),
  getStats: () => api.get('/invoices/stats/overview'),
};

// Expenses API
export const expensesAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  getOne: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  approve: (id, approvalNotes) => api.put(`/expenses/${id}/approve`, { approvalNotes }),
  reject: (id, approvalNotes) => api.put(`/expenses/${id}/reject`, { approvalNotes }),
  delete: (id) => api.delete(`/expenses/${id}`),
  getStats: () => api.get('/expenses/stats/overview'),
};

// Refunds API
export const refundsAPI = {
  getAll: (params) => api.get('/refunds', { params }),
  getOne: (id) => api.get(`/refunds/${id}`),
  create: (data) => api.post('/refunds', data),
  approve: (id) => api.put(`/refunds/${id}/approve`),
  process: (id) => api.put(`/refunds/${id}/process`),
  reject: (id, rejectionReason) => api.put(`/refunds/${id}/reject`, { rejectionReason }),
  delete: (id) => api.delete(`/refunds/${id}`),
};

// Audit Logs API
export const auditLogsAPI = {
  getAll: (params) => api.get('/audit-logs', { params }),
  getOne: (id) => api.get(`/audit-logs/${id}`),
  getUserActivity: (userId, params) => api.get(`/audit-logs/user/${userId}`, { params }),
  getSummary: (params) => api.get('/audit-logs/summary/overview', { params }),
  exportCSV: (params) => api.get('/audit-logs/export/csv', { 
    params, 
    responseType: 'blob' 
  }),
};

export default api;
