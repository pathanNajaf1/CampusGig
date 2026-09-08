import api from './client';

export const applyToGig = (payload) => api.post('/applications', payload).then((r) => r.data);
export const getMyApplications = () => api.get('/applications/my').then((r) => r.data);
export const getApplicationsForGig = (gigId) =>
  api.get(`/applications/gig/${gigId}`).then((r) => r.data);
export const updateApplicationStatus = (id, status) =>
  api.put(`/applications/${id}/status`, { status }).then((r) => r.data);
export const withdrawApplication = (id) => api.delete(`/applications/${id}`).then((r) => r.data);
