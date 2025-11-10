import { defineStore } from 'pinia';
import apiClient from '@/services/api';
import { ref, computed } from 'vue';

export const useIntegrationsStore = defineStore('integrations', () => {
  const integration = ref(null); // Usaremos null para indicar que no hay conexión
  const loading = ref(false);
  const error = ref(null);

  const isConnected = computed(() => integration.value && integration.value.id);

  async function fetchStatus() {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/integrations/status/');
      integration.value = response.data.id ? response.data : null;
    } catch (e) {
      error.value = 'No se pudo cargar el estado de la integración.';
      console.error(e);
    } finally {
      loading.value = false;
    }
  }

  async function startSync() {
    await apiClient.post('/integrations/stripe/sync/');
    // La UI se actualizará con el polling que añadiremos en el componente
    await fetchStatus();
  }

  // (La lógica para desconectar necesitaría un endpoint DELETE que aún no hemos creado)

  return { integration, loading, error, isConnected, fetchStatus, startSync };
});