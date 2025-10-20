import api from './api';

export const companyService = {
  // SuperAdmin endpoints
  // Fetch paged/s searched list of companies. params: { page, pageSize, search }
  getAllCompanies: async (params = {}) => {
    const response = await api.get('/api/superadmin/Company/GetAll', { params });
    // returns body: { success, count, data: [...] }
    return response;
  },

  getCompanyById: async (id) => {
    const response = await api.get(`/api/superadmin/companies/${id}`);
    return response.data;
  },

  createCompany: async (data) => {
    const response = await api.post('/api/superadmin/companies', data);
    return response.data;
  },

  updateCompany: async (id, data) => {
    const response = await api.put(`/api/superadmin/companies/${id}`, data);
    return response.data;
  },

  deleteCompany: async (id) => {
    const response = await api.delete(`/api/superadmin/companies/${id}`);
    return response.data;
  },

  // Company Admin endpoints
  getMyCompany: async () => {
    const response = await api.get('/api/company/profile');
    return response.data;
  },

  updateMyCompany: async (data) => {
    const response = await api.put('/api/company/profile', data);
    return response.data;
  },
};

export default companyService;
