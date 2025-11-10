import { defineStore } from 'pinia';
import apiClient from '@/services/api';
import { ref } from 'vue';

export const useReportsStore = defineStore('reports', () => {
  const reports = ref([]);
  const pagination = ref({ count: 0, next: null, previous: null });
  const loading = ref(false);
  const error = ref(null);
  let pollingInterval = null;

  async function fetchReports(filters = {}) {
    // No establecer loading=true si esto es una llamada de polling en segundo plano
    if (!pollingInterval) {
      loading.value = true;
    }
    error.value = null;

    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.search) params.append('search', filters.search);
      
      const response = await apiClient.get('/reports/', { params });

      // Asumimos que la respuesta SIEMPRE será paginada gracias a la config de Django
      reports.value = response.data.results;
      pagination.value = {
        count: response.data.count,
        next: response.data.next,
        previous: response.data.previous,
      };

      // Lógica de polling
      const needsPolling = reports.value.some(r => ['PROCESSING', 'PENDING'].includes(r.status));
      if (needsPolling && !pollingInterval) {
        pollingInterval = setInterval(() => fetchReports(filters), 5000);
      } else if (!needsPolling && pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
      }
    } catch (e) {
      error.value = 'No se pudieron cargar los reportes.';
      console.error('Error en fetchReports:', e);
      // Detener el polling si hay un error
      if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
      }
    } finally {
      loading.value = false;
    }
  }

  return { reports, pagination, loading, error, fetchReports };
});