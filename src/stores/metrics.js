import { defineStore } from 'pinia';
import apiClient from '@/services/api';
import { ref } from 'vue';

export const useMetricsStore = defineStore('metrics', () => {
  // --- STATE ---
  const summary = ref({
    total_income: 0,
    total_expense: 0,
    net_profit: 0,
  });
  
  const latestSaaS = ref({
    mrr: 0,
    churn_rate: 0,
    customer_ltv: 0,
  });

  const mrrGrowth = ref({
    labels: [],
    data: [],
  });

  const loading = ref(false);
  const error = ref(null);

  // --- ACTIONS ---
  async function fetchAllMetrics() {
    loading.value = true;
    error.value = null;
    try {
      // Hacemos las peticiones en paralelo para mayor eficiencia
      const [summaryRes, latestRes, mrrGrowthRes] = await Promise.all([
        apiClient.get('/dashboard/summary/'),
        apiClient.get('/metrics/latest/'),
        apiClient.get('/metrics/mrr-growth'),
      ]);
      
      summary.value = summaryRes.data;
      latestSaaS.value = latestRes.data;
      mrrGrowth.value = mrrGrowthRes.data;

    } catch (e) {
      error.value = 'No se pudieron cargar las métricas.';
      console.error('Error fetching metrics:', e);
    } finally {
      loading.value = false;
    }
  }

  return { summary, latestSaaS, mrrGrowth, loading, error, fetchAllMetrics };
});

