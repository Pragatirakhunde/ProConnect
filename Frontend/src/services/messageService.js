import api from './api';

export const messageService = {
  async sendMessage(receiverId, content) {
    const response = await api.post(`/messages/${receiverId}`, { content });
    return response.data;
  },

  async getConversation(userId) {
    const response = await api.get(`/messages/conversation/${userId}`);
    return response.data;
  },

  async getConversations() {
    const response = await api.get('/messages/conversations');
    return response.data;
  },

  async markAsRead(userId) {
    const response = await api.put(`/messages/read/${userId}`);
    return response.data;
  }
};