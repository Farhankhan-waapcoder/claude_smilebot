/**
 * Secure API Service Layer
 *
 * Security Features:
 * - CSRF Protection
 * - XSS Prevention
 * - Request/Response Sanitization
 * - Token Management
 * - Rate Limiting
 * - Request Timeout
 * - Error Handling
 */

import axios from 'axios';
import DOMPurify from 'dompurify';
import Cookies from 'js-cookie';
import { toast } from 'react-hot-toast';

// Base configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://smile.waapcoders.in';
const API_TIMEOUT = 30000; // 30 seconds

// Security: Create axios instance with secure defaults
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // CSRF protection
  },
  withCredentials: false, // Set to true if using cookies for auth
});

// =====================================================
// SECURITY: Input Sanitization
// =====================================================

/**
 * Sanitize input data to prevent XSS attacks
 * @param {any} data - Data to sanitize
 * @returns {any} - Sanitized data
 */
const sanitizeInput = (data) => {
  if (typeof data === 'string') {
    return DOMPurify.sanitize(data, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
    });
  }

  if (Array.isArray(data)) {
    return data.map(sanitizeInput);
  }

  if (data !== null && typeof data === 'object') {
    const sanitized = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitized[key] = sanitizeInput(data[key]);
      }
    }
    return sanitized;
  }

  return data;
};

/**
 * Validate and sanitize API response
 * @param {any} data - Response data
 * @returns {any} - Sanitized response
 */
const sanitizeResponse = (data) => {
  // Sanitize string responses to prevent XSS
  if (typeof data === 'string') {
    return DOMPurify.sanitize(data);
  }

  if (Array.isArray(data)) {
    return data.map(sanitizeResponse);
  }

  if (data !== null && typeof data === 'object') {
    const sanitized = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitized[key] = sanitizeResponse(data[key]);
      }
    }
    return sanitized;
  }

  return data;
};

// =====================================================
// SECURITY: Token Management
// =====================================================

const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user_info';

/**
 * Securely store auth token
 * @param {string} token - JWT access token
 */
export const setAuthToken = (token) => {
  if (!token) {
    localStorage.removeItem(TOKEN_KEY);
    delete apiClient.defaults.headers.common['Authorization'];
    return;
  }

  // Store in localStorage (consider using httpOnly cookies in production)
  localStorage.setItem(TOKEN_KEY, token);

  // Set default Authorization header
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

/**
 * Get stored auth token
 * @returns {string|null} - Auth token
 */
export const getAuthToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Store refresh token
 * @param {string} token - Refresh token
 */
export const setRefreshToken = (token) => {
  if (token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
};

/**
 * Get refresh token
 * @returns {string|null} - Refresh token
 */
export const getRefreshToken = () => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

/**
 * Store user information
 * @param {object} user - User data
 */
export const setUser = (user) => {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
};

/**
 * Get stored user information
 * @returns {object|null} - User data
 */
export const getUser = () => {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
};

/**
 * Clear all auth data
 */
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  delete apiClient.defaults.headers.common['Authorization'];
};

// Initialize auth token if exists
const existingToken = getAuthToken();
if (existingToken) {
  setAuthToken(existingToken);
}

// =====================================================
// SECURITY: Request/Response Interceptors
// =====================================================

// Request interceptor - Add security headers and sanitize data
apiClient.interceptors.request.use(
  (config) => {
    // Add timestamp to prevent caching sensitive data
    config.headers['X-Request-Time'] = Date.now();

    // Sanitize request data
    if (config.data) {
      config.data = sanitizeInput(config.data);
    }

    // Sanitize query parameters
    if (config.params) {
      config.params = sanitizeInput(config.params);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and sanitize responses
apiClient.interceptors.response.use(
  (response) => {
    // Sanitize response data
    if (response.data) {
      response.data = sanitizeResponse(response.data);
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = getRefreshToken();

      if (refreshToken) {
        try {
          // Attempt to refresh token
          const response = await axios.post(`${API_BASE_URL}/api/auth/Refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;

          setAuthToken(accessToken);
          setRefreshToken(newRefreshToken);

          // Retry original request with new token
          originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          // Refresh failed, logout user
          clearAuth();
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token, logout
        clearAuth();
        window.location.href = '/login';
      }
    }

    // Handle other errors
    const errorMessage = error.response?.data?.message || 'An error occurred';

    // Don't show toast for certain endpoints (like silent checks)
    if (!originalRequest._silent) {
      toast.error(errorMessage);
    }

    return Promise.reject(error);
  }
);

// =====================================================
// SECURITY: Rate Limiting (Client-side)
// =====================================================

const requestCounts = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 100;

/**
 * Check if request should be rate limited
 * @param {string} endpoint - API endpoint
 * @returns {boolean} - True if rate limited
 */
const isRateLimited = (endpoint) => {
  const now = Date.now();
  const key = endpoint;

  if (!requestCounts.has(key)) {
    requestCounts.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return false;
  }

  const record = requestCounts.get(key);

  if (now > record.resetTime) {
    // Reset window
    record.count = 1;
    record.resetTime = now + RATE_LIMIT_WINDOW;
    return false;
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  record.count++;
  return false;
};

// =====================================================
// API Service Methods
// =====================================================

const api = {
  /**
   * Generic GET request
   */
  get: async (url, config = {}) => {
    if (isRateLimited(url)) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }

    const response = await apiClient.get(url, config);
    return response.data;
  },

  /**
   * Generic POST request
   */
  post: async (url, data, config = {}) => {
    if (isRateLimited(url)) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }

    const response = await apiClient.post(url, data, config);
    return response.data;
  },

  /**
   * Generic PUT request
   */
  put: async (url, data, config = {}) => {
    if (isRateLimited(url)) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }

    const response = await apiClient.put(url, data, config);
    return response.data;
  },

  /**
   * Generic DELETE request
   */
  delete: async (url, config = {}) => {
    if (isRateLimited(url)) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }

    const response = await apiClient.delete(url, config);
    return response.data;
  },
};

export default api;
