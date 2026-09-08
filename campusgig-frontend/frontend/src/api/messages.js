import api from './client';

export const startConversation = (payload) =>
  api.post('/messages/conversations', payload).then((r) => r.data);
export const getConversations = () => api.get('/messages/conversations').then((r) => r.data);
export const getMessages = (conversationId, after) =>
  api
    .get(`/messages/conversations/${conversationId}`, { params: after ? { after } : {} })
    .then((r) => r.data);
export const sendMessage = (conversationId, text) =>
  api.post(`/messages/conversations/${conversationId}`, { text }).then((r) => r.data);
export const getUnreadCount = () => api.get('/messages/unread-count').then((r) => r.data);
