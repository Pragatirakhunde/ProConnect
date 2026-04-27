import api from './api';

export const userService = {
  async getUserProfile(userId) {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  async updateProfile(data) {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  async uploadProfilePicture(file) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.put('/users/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async addExperience(data) {
    const response = await api.post('/users/experience', data);
    return response.data;
  },

  async deleteExperience(expId) {
    const response = await api.delete(`/users/experience/${expId}`);
    return response.data;
  },

  async addEducation(data) {
    const response = await api.post('/users/education', data);
    return response.data;
  },

  async deleteEducation(eduId) {
    const response = await api.delete(`/users/education/${eduId}`);
    return response.data;
  }
};