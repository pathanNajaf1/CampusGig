import api from './client';

export const getFeed = (params) => api.get('/posts', { params }).then((r) => r.data);
export const createPost = (content) => api.post('/posts', { content }).then((r) => r.data);
export const toggleLike = (postId) => api.put(`/posts/${postId}/like`).then((r) => r.data);
export const addComment = (postId, text) =>
  api.post(`/posts/${postId}/comments`, { text }).then((r) => r.data);
export const deletePost = (postId) => api.delete(`/posts/${postId}`).then((r) => r.data);
