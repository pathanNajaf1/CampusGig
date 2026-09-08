import api from './client';

export const getGigs = (params) => api.get('/gigs', { params }).then((r) => r.data);
export const getGigById = (id) => api.get(`/gigs/${id}`).then((r) => r.data);
export const createGig = (payload) => api.post('/gigs', payload).then((r) => r.data);
export const updateGig = (id, payload) => api.put(`/gigs/${id}`, payload).then((r) => r.data);
export const deleteGig = (id) => api.delete(`/gigs/${id}`).then((r) => r.data);
export const getMyPostedGigs = () => api.get('/gigs/my/posted').then((r) => r.data);
export const toggleSaveGig = (id) => api.put(`/gigs/${id}/save`).then((r) => r.data);
export const getSavedGigs = () => api.get('/gigs/saved/my').then((r) => r.data);
