import client from './client';

export const authAPI = {
  login: (data) => client.post('/auth/login', data),
  register: (data) => client.post('/auth/register', data),
  refresh: (data) => client.post('/auth/refresh', data),
  logout: (data) => client.post('/auth/logout', data),
};

export const studentsAPI = {
  getAll: (params) => client.get('/students', { params }),
  getById: (id) => client.get(`/students/${id}`),
  update: (id, data) => client.put(`/students/${id}`, data),
  uploadResume: (id, formData) => client.post(`/students/${id}/resume`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getMatches: (id) => client.get(`/students/${id}/matches`),
  getReadiness: (id) => client.get(`/students/${id}/readiness`),
  getSkillGaps: (id) => client.get(`/students/${id}/skill-gaps`),
};

export const companiesAPI = {
  getAll: () => client.get('/companies'),
  getById: (id) => client.get(`/companies/${id}`),
  create: (data) => client.post('/companies', data),
  update: (id, data) => client.put(`/companies/${id}`, data),
  getJobs: (id) => client.get(`/companies/${id}/jobs`),
};

export const jobsAPI = {
  getAll: (params) => client.get('/jobs', { params }),
  getById: (id) => client.get(`/jobs/${id}`),
  create: (data) => client.post('/jobs', data),
  update: (id, data) => client.put(`/jobs/${id}`, data),
  remove: (id) => client.delete(`/jobs/${id}`),
  getEligibleStudents: (id) => client.get(`/jobs/${id}/eligible-students`),
  getPredictions: () => client.get('/jobs/predictions'),
};

export const applicationsAPI = {
  apply: (data) => client.post('/applications', data),
  getByStudent: (studentId) => client.get(`/applications/student/${studentId}`),
  getByJob: (jobId) => client.get(`/applications/job/${jobId}`),
  updateStatus: (id, data) => client.put(`/applications/${id}/status`, data),
  submitFeedback: (id, data) => client.post(`/applications/${id}/feedback`, data),
};

export const analyticsAPI = {
  overview: () => client.get('/analytics/overview'),
  byBranch: () => client.get('/analytics/by-branch'),
  byCompany: () => client.get('/analytics/by-company'),
  packages: () => client.get('/analytics/packages'),
  trends: () => client.get('/analytics/trends'),
};

export const alumniAPI = {
  getAll: (params) => client.get('/alumni', { params }),
  create: (data) => client.post('/alumni', data),
  heatmap: () => client.get('/alumni/heatmap'),
};

export const notificationsAPI = {
  getAll: () => client.get('/notifications'),
  markRead: (id) => client.put(`/notifications/${id}/read`),
  markAllRead: () => client.put('/notifications/read-all'),
  broadcast: (data) => client.post('/notifications/broadcast', data),
};

export const offersAPI = {
  compare: (jobIds) => client.post('/offers/compare', { jobIds }),
};
