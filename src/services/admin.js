import api from './api';

const adminService = {
  // Fetch summary dashboard for superadmin
  getSummary: async () => {
    const response = await api.get('/api/superadmin/Dashboard/Summary');
    // expected response: { success, message, fetchedAt, data: { TotalCompanies, ActiveCompanies, ... } }
    return response;
  },
};

export default adminService;
