import api from './api';

export const supportService = {
  // Get all tickets
  getAllTickets: async () => {
    const response = await api.get('/api/company/CompanySupport/Tickets');
    return response.data;
  },

  // Get ticket by ID
  getTicketById: async (id) => {
    const response = await api.get(`/api/company/CompanySupport/Tickets/${id}`);
    return response.data;
  },

  // Create ticket
  createTicket: async (data) => {
    const response = await api.post('/api/company/CompanySupport/RaiseTicket', data);
    return response.data;
  },

  // Update ticket
  updateTicket: async (id, data) => {
    const response = await api.put(`/api/company/support/tickets/${id}`, data);
    return response.data;
  },

  // Close ticket
  closeTicket: async (id) => {
    const response = await api.put(`/api/company/support/tickets/${id}/close`);
    return response.data;
  },

  // Add comment to ticket
  addComment: async (ticketId, comment) => {
    const response = await api.post(`/api/company/support/tickets/${ticketId}/comments`, {
      comment,
    });
    return response.data;
  },
};

export default supportService;
