import api from './api';

export const connectionService = {
  async sendRequest(userId) {
    const response = await api.post(`/connections/request/${userId}`);
    return response.data;
  },

  async acceptRequest(connectionId) {
    const response = await api.put(`/connections/accept/${connectionId}`);
    return response.data;
  },

  async rejectRequest(connectionId) {
    const response = await api.put(`/connections/reject/${connectionId}`);
    return response.data;
  },

  async getRequests() {
    const response = await api.get('/connections/requests');
    return response.data;
  },

  async getConnections() {
    const response = await api.get('/connections');
    return response.data;
  },

  async removeConnection(userId) {
    const response = await api.delete(`/connections/${userId}`);
    return response.data;
  }
};