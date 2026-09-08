import api from './client';

export const createReview = (payload) => api.post('/reviews', payload).then((r) => r.data);
export const getReviewsForUser = (userId) =>
  api.get(`/reviews/user/${userId}`).then((r) => r.data);
