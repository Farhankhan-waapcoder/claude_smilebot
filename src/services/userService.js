import api from './api';

export const userService = {
  // SuperAdmin endpoints
  getAllUsers: async () => {
    const response = await api.get('/api/superadmin/users');
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/api/superadmin/users/${id}`);
    return response.data;
  },

  createUser: async (data) => {
    const response = await api.post('/api/superadmin/users', data);
    return response.data;
  },

  updateUser: async (id, data) => {
    const response = await api.put(`/api/superadmin/users/${id}`, data);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/api/superadmin/users/${id}`);
    return response.data;
  },

  // Company Admin endpoints
  getCompanyUsers: async () => {
    const response = await api.get('/api/company/users');
    return response.data;
  },

  inviteUser: async (data) => {
    const response = await api.post('/api/company/users/invite', data);
    return response.data;
  },
};

export default userService;
