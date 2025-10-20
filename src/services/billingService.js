import api from './api';

export const billingService = {
  // Get invoices
  // Get invoices (generate invoices for a date range).
  // params: { from, to, companyId }
  getInvoices: async ({ from, to, companyId } = {}) => {
    const response = await api.post('/api/superadmin/Billing/GenerateInvoices', {
      params: { from, to, companyId },
    });
    // expected response shape: { success, message, count, data? }
    return response.data;
  },

  // Get invoice by ID
  getInvoiceById: async (id) => {
    const response = await api.get(`/api/superadmin/billing/invoices/${id}`);
    return response.data;
  },

  // Create invoice
  createInvoice: async (data) => {
    const response = await api.post('/api/superadmin/billing/invoices', data);
    return response.data;
  },

  // Get payments
  getPayments: async (companyId) => {
    const response = await api.get('/api/superadmin/billing/payments', {
      params: { companyId },
    });
    return response.data;
  },

  // Record payment
  recordPayment: async (data) => {
    const response = await api.post('/api/superadmin/billing/payments', data);
    return response.data;
  },

  // Company endpoints
  getMyInvoices: async () => {
    const response = await api.get('/api/company/billing/invoices');
    return response.data;
  },

  getMyPayments: async () => {
    const response = await api.get('/api/company/billing/payments');
    return response.data;
  },
};

export default billingService;
