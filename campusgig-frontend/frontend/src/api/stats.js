import api from './client';

export const getStats = () => api.get('/stats').then((r) => r.data);
export const getMyStats = () => api.get('/stats/me').then((r) => r.data);
