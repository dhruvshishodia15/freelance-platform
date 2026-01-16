import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth service
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  refreshToken: () => api.post('/auth/refresh'),
};

// User service
export const userService = {
  getProfile: (userId) => api.get(`/users/profile/${userId}`),
  updateProfile: (userData) => api.put('/users/profile', userData),
  getFreelancers: (params) => api.get('/users/freelancers', { params }),
  searchUsers: (params) => api.get('/users/search', { params }),
  addSkills: (skills) => api.post('/users/skills', { skills }),
  removeSkill: (skill) => api.delete(`/users/skills/${encodeURIComponent(skill)}`),
};

// Project service
export const projectService = {
  createProject: (projectData) => api.post('/projects', projectData),
  getProjects: (params) => api.get('/projects', { params }),
  getProject: (projectId) => api.get(`/projects/${projectId}`),
  updateProject: (projectId, projectData) => api.put(`/projects/${projectId}`, projectData),
  deleteProject: (projectId) => api.delete(`/projects/${projectId}`),
  getUserProjects: (userId, params) => api.get(`/projects/user/${userId}`, { params }),
  closeProject: (projectId) => api.post(`/projects/${projectId}/close`),
};

// Proposal service
export const proposalService = {
  submitProposal: (proposalData) => api.post('/proposals', proposalData),
  getProjectProposals: (projectId) => api.get(`/proposals/project/${projectId}`),
  getFreelancerProposals: (freelancerId, params) => api.get(`/proposals/freelancer/${freelancerId}`, { params }),
  acceptProposal: (proposalId) => api.put(`/proposals/${proposalId}/accept`),
  rejectProposal: (proposalId, clientMessage) => api.put(`/proposals/${proposalId}/reject`, { clientMessage }),
  withdrawProposal: (proposalId) => api.put(`/proposals/${proposalId}/withdraw`),
};

// Review service
export const reviewService = {
  createReview: (reviewData) => api.post('/reviews', reviewData),
  getUserReviews: (userId, params) => api.get(`/reviews/user/${userId}`, { params }),
  getProjectReviews: (projectId) => api.get(`/reviews/project/${projectId}`),
  markHelpful: (reviewId) => api.put(`/reviews/${reviewId}/helpful`),
  markNotHelpful: (reviewId) => api.put(`/reviews/${reviewId}/not-helpful`),
};

export default api;
