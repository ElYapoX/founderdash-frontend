import { defineStore } from 'pinia';
import apiClient from '@/services/api';
import { ref } from 'vue';

export const useRulesStore = defineStore('rules', () => {
  const rules = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function fetchRules() {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/rules/');
      rules.value = response.data.results || response.data;
    } catch (e) {
      error.value = 'No se pudieron cargar las reglas.';
      console.error(e);
    } finally {
      loading.value = false;
    }
  }

  async function createRule(payload) { // payload será { keyword: '...', category_id: '...' }
    await apiClient.post('/rules/', payload);
    await fetchRules();
  }
  
  async function deleteRule(id) {
    await apiClient.delete(`/rules/${id}/`);
    rules.value = rules.value.filter(r => r.id !== id);
  }

  return { rules, loading, error, fetchRules, createRule, deleteRule };
});