import api from './api';

export const planService = {
  // Get all plans
  getAllPlans: async () => {
    const response = await api.get('/api/superadmin/plans');
    return response.data;
  },

  // Get plan by ID
  getPlanById: async (id) => {
    const response = await api.get(`/api/superadmin/plans/${id}`);
    return response.data;
  },

  // Create plan
  createPlan: async (data) => {
    const response = await api.post('/api/superadmin/plans', data);
    return response.data;
  },

  // Update plan
  updatePlan: async (id, data) => {
    const response = await api.put(`/api/superadmin/plans/${id}`, data);
    return response.data;
  },

  // Delete plan
  deletePlan: async (id) => {
    const response = await api.delete(`/api/superadmin/plans/${id}`);
    return response.data;
  },
};

export default planService;
