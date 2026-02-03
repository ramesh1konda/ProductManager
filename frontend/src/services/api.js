import axios from 'axios';

// For IIS deployment, the backend will be on the same server
// For local development, use localhost:5000
const API_BASE_URL = window.location.hostname === 'localhost' && window.location.port === '3000'
  ? 'http://localhost:5000/api'
  : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Add request interceptor for logging (optional)
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('API Error: No response received');
    } else {
      // Error in request setup
      console.error('API Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export const productAPI = {
  getAll: (filter = '') => api.get(`/products?filter=${encodeURIComponent(filter)}`),
  getById: (id) => api.get(`/products/${encodeURIComponent(id)}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${encodeURIComponent(id)}`, data),
  delete: (id) => api.delete(`/products/${encodeURIComponent(id)}`),
};

export const adminAPI = {
  login: (data) => api.post('/admin/login', data),
  getUsers: (filter = '') => api.get(`/admin/users?filter=${encodeURIComponent(filter)}`),
  getUserById: (id) => api.get(`/admin/users/${encodeURIComponent(id)}`),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${encodeURIComponent(id)}`, data),
  updateUserStatus: (id, data) => api.put(`/admin/users/${encodeURIComponent(id)}/inactivate`, data),
  getProfiles: () => api.get('/admin/profiles')
};

export default api;
