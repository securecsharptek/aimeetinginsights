import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const signup = (email, password) =>
  api.post('/api/auth/signup', { email, password });

export const login = (email, password) =>
  api.post('/api/auth/login', { email, password });

export const getMe = () =>
  api.get('/api/auth/me');

// Meetings
export const processMeeting = (transcript) =>
  api.post('/api/meetings/process', { transcript });

export const getMeetings = () =>
  api.get('/api/meetings');

export const getMeeting = (id) =>
  api.get(`/api/meetings/${id}`);

export const updateActionItem = (meetingId, itemId, data) =>
  api.patch(`/api/meetings/${meetingId}/action-items/${itemId}`, data);

export const chatMeeting = (meetingId, question) =>
  api.post(`/api/meetings/${meetingId}/chat`, { question });

export const regenerateSuggestions = (meetingId) =>
  api.post(`/api/meetings/${meetingId}/suggestions/regenerate`);

export default api;
