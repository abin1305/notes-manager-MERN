import axios from 'axios';

// Use the full backend URL for both development and production
const API_URL = import.meta.env.PROD
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:5000/api';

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
  (error) => Promise.reject(error)
);

// Add response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Automatically handle 401 Unauthorized errors by logging the user out
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (name, email, password) =>
    api.post('/auth/register', { name, email, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
};

// Notes APIs
export const notesAPI = {
  getAll: () => api.get('/notes'),
  create: (title, description) =>
    api.post('/notes', { title, description }),
  update: (id, data) =>
    api.put(`/notes/${id}`, data),
  delete: (id) =>
    api.delete(`/notes/${id}`),
};

export default api;
