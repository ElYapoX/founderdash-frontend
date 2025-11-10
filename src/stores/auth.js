import { defineStore } from 'pinia';
import apiClient from '../services/api';
import router from '../router';

export const useAuthStore = defineStore('auth', {
    state: () => ({
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    user: null, // Guardaremos los datos del usuario aquí más adelante
    loginError: null,
    registerError: null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.accessToken,
  },
  actions: {
    
    // Acción de Login
    async login(username, password) {
      try {
        const response = await apiClient.post('/token/', { username, password });
        this.accessToken = response.data.access;
        this.refreshToken = response.data.refresh;
        localStorage.setItem('accessToken', this.accessToken);
        localStorage.setItem('refreshToken', this.refreshToken);
        router.push({ name: 'dashboard' });
      } catch (error) {
        // Si hay un error, lo guardamos para mostrarlo en la UI
        if (error.response && error.response.status === 401) {
          this.loginError = 'Usuario o contraseña incorrectos.';
        } else {
          this.loginError = 'Ocurrió un error. Por favor, inténtalo de nuevo.';
        }
        console.error('Error de login:', error);
      }
    },
    async refreshTokenAction() {
      if (!this.refreshToken) {
        throw new Error("No hay refresh token.");
      }
      try {
        const response = await apiClient.post('/token/refresh/', {
          refresh: this.refreshToken,
        });
        this.accessToken = response.data.access;
        localStorage.setItem('accessToken', this.accessToken);
      } catch (error) {
        console.error("No se pudo refrescar el token", error);
        throw error;
      }
    },
    logout() {
      // Limpiamos el estado
      this.accessToken = null;
      this.refreshToken = null;
      this.user = null;

      // Limpiamos localStorage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');

      // Eliminamos la cabecera de Axios
      delete apiClient.defaults.headers.common['Authorization'];

      // Redirigimos al login
      router.push({ name: 'login' });
    },
    async register(payload) { // payload será { username, email, password }
      this.registerError = null;
      try {
        await apiClient.post('/register/', payload);
        
        router.push({ name: 'login', query: { registered: 'true' } });
      } catch (error) {
        if (error.response && error.response.data) {
          const errors = error.response.data;
          this.registerError = Object.values(errors).flat().join(' ');
        } else {
          this.registerError = 'Ocurrió un error inesperado al registrar la cuenta.';
        }
        console.error('Error de registro:', error);
        throw error;
      }
    },
  },
});