import api from './api';

export const searchService = {
  async searchUsers(query) {
    const response = await api.get(`/search/users?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  async searchPosts(query) {
    const response = await api.get(`/search/posts?q=${encodeURIComponent(query)}`);
    return response.data;
  }
};