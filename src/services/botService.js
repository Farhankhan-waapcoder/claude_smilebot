import api from './api';

export const botService = {
  // Get all bots for the company
  getAllBots: async () => {
    const response = await api.get('/api/company/Bot/list');
    console.log('Fetched bots:', response.data);
    return response;
  },

  // Get bot by ID
  getBotById: async (id) => {
    const response = await api.get(`/api/company/bots/${id}`);
    return response.data;
  },

  // Create new bot
  createBot: async (data) => {
    const response = await api.post('/api/company/Bot/create', data);
    return response.data;
  },

  // Update bot
  updateBot: async (id, data) => {
    const response = await api.put(`/api/company/bots/${id}`, data);
    return response.data;
  },

  // Delete bot
  deleteBot: async (id) => {
    const response = await api.delete(`/api/company/bots/${id}`);
    return response.data;
  },

  // Get bot channels
  getBotChannels: async (botId) => {
    const response = await api.get(`/api/company/bots/${botId}/channels`);
    return response.data;
  },

  // Create bot channel
  createBotChannel: async (botId, data) => {
    const response = await api.post(`/api/company/bots/${botId}/channels`, data);
    return response.data;
  },

  // Update bot channel
  updateBotChannel: async (botId, channelId, data) => {
    const response = await api.put(`/api/company/bots/${botId}/channels/${channelId}`, data);
    return response.data;
  },

  // Delete bot channel
  deleteBotChannel: async (botId, channelId) => {
    const response = await api.delete(`/api/company/bots/${botId}/channels/${channelId}`);
    return response.data;
  },

  // Regenerate bot token
  regenerateToken: async (botId) => {
    const response = await api.post(`/api/company/Bot/${botId}/token`);
    return response;
  },
};

export default botService;
