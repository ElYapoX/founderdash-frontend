import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const apiClient = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.accessToken) {
    config.headers.Authorization = `Bearer ${authStore.accessToken}`;
  }
  return config;
}, (error) => Promise.reject(error));

apiClient.interceptors.response.use((response) => response, async (error) => {
  const originalRequest = error.config;
  if (error.response.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    const authStore = useAuthStore();
    try {
      await authStore.refreshTokenAction(); // Suponiendo que creamos esta acción
      // Reintentar la petición original con la nueva cabecera
      return apiClient(originalRequest);
    } catch (refreshError) {
      authStore.logout(); // Si el refresco falla, cerrar sesión
      return Promise.reject(refreshError);
    }
  }
  return Promise.reject(error);
});

export default apiClient;