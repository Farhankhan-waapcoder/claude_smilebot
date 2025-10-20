import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/api/auth/Login', { email, password });
    return response.data;
  },

  register: async (data) => {
    const response = await api.post('/api/auth/Register', data);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/api/auth/ForgotPassword', { email });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    const response = await api.post('/api/auth/ResetPassword', { token, newPassword });
    return response.data;
  },

  refreshToken: async (refreshToken) => {
    const response = await api.post('/api/auth/RefreshToken', { refreshToken });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/api/auth/Logout');
    return response.data;
  },
};

export default authService;
