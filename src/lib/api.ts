import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('resq_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth
export const authAPI = {
  signup: (data: { name: string; email: string; phone: string; password: string }) =>
    api.post('/auth/signup', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  sendOTP: (phone: string) => api.post('/auth/send-otp', { phone }),
  verifyOTP: (phone: string, code: string) => api.post('/auth/verify-otp', { phone, code }),
};

// User
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data: any) => api.put('/user/update', data),
};

// SOS
export const sosAPI = {
  trigger: (data: { location: { lat: number; lng: number }; triggerMethod?: string }) =>
    api.post('/sos/trigger', data),
  cancel: (sosId: string) => api.post('/sos/cancel', { sosId }),
  getHistory: () => api.get('/sos/history'),
};

// Location
export const locationAPI = {
  update: (data: { lat: number; lng: number; accuracy?: number }) =>
    api.post('/location/update', data),
};

// Contacts
export const contactsAPI = {
  add: (data: { name: string; phone: string; relation: string; email?: string }) =>
    api.post('/contacts/add', data),
  getAll: () => api.get('/contacts'),
  delete: (id: string) => api.delete(`/contacts/${id}`),
};

// Chat
export const chatAPI = {
  sendMessage: (message: string) => api.post('/chat/message', { message }),
};

// AI
export const aiAPI = {
  detect: (audioBlob: Blob, location?: { lat: number; lng: number }) => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    if (location) formData.append('location', JSON.stringify(location));
    return api.post('/ai/detect', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getHistory: () => api.get('/ai/history'),
};

export default api;
