import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosError } from 'axios';
import { toast } from 'sonner';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/v1`;

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

interface ErrorResponse {
  success?: boolean;
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data as ErrorResponse;
      
      switch (status) {
        case 401:
          if (!window.location.pathname.includes('/login')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            toast.error('Session expired. Please login again.');
          }
          break;
        case 403:
          toast.error(data.error?.message || data.message || 'You do not have permission to perform this action.');
          break;
        case 404:
          toast.error(data.error?.message || data.message || 'Resource not found.');
          break;
        case 422:
          toast.error(data.error?.message || data.message || 'Validation error.');
          break;
        case 500:
          toast.error('Internal server error. Please try again later.');
          break;
        default:
          if (!window.location.pathname.includes('/login')) {
            toast.error(data.error?.message || data.message || 'An error occurred. Please try again.');
          }
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

export default api;
