import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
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

// Auth APIs
export const register = (userData) => api.post('/auth/register', userData);
export const login = (userData) => api.post('/auth/login', userData);
export const getCurrentUser = () => api.get('/auth/me');

// Topic APIs
export const getTopics = () => api.get('/topics');
export const getTopic = (id) => api.get(`/topics/${id}`);
export const createTopic = (topicData) => api.post('/topics', topicData);
export const upvoteTopic = (id) => api.put(`/topics/${id}/upvote`);
export const replyToTopic = (id, replyData) => api.post(`/topics/${id}/reply`, replyData);

// Reply APIs
export const upvoteReply = (id) => api.put(`/replies/${id}/upvote`);
export const replyToReply = (id, replyData) => api.post(`/replies/${id}/reply`, replyData);

export default api;