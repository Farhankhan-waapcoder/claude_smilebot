import api from './api';

export const analyticsService = {
  // Get dashboard stats
  getDashboardStats: async () => {
    const response = await api.get('/api/company/CompanyDashboard/Overview');
    return response;
  },

  // Get AI usage
  getAIUsage: async (startDate, endDate) => {
    const response = await api.get('/api/company/CompanyAnalytics/Overview', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  // Get bot analytics
  getBotAnalytics: async (botId, startDate, endDate) => {
    const response = await api.get(`/api/company/analytics/bots/${botId}`, {
      params: { startDate, endDate },
    });
    return response.data;
  },

  // Get chat sessions
  getChatSessions: async (botId, page = 1, limit = 20) => {
    const response = await api.get('/api/company/analytics/chat-sessions', {
      params: { botId, page, limit },
    });
    return response.data;
  },

  // Get session details
  getSessionDetails: async (sessionId) => {
    const response = await api.get(`/api/company/analytics/sessions/${sessionId}`);
    return response.data;
  },
};

export default analyticsService;
