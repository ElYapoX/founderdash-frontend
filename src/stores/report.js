import { defineStore } from 'pinia';
import apiClient from '@/services/api';
import { ref } from 'vue';

export const useReportStore = defineStore('report', () => {
  // --- STATE ---
  const report = ref(null);
  const cashFlow = ref({ labels: [], incomes: [], expenses: [] });
  const expenseBreakdown = ref({ labels: [], data: [] });
  const transactions = ref([]);
  const loading = ref(false);
  const error = ref(null);
  let pollingInterval = null;

  // --- ACTIONS ---
  function stopPolling() {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      pollingInterval = null;
    }
  }

  function startPolling(reportId) {
    stopPolling(); 
    pollingInterval = setInterval(() => fetchReportData(reportId), 3000);
  }

  async function fetchReportData(reportId) {
    
    if (!pollingInterval) {
      loading.value = true;
    }
    error.value = null;

    try {
      const [reportRes, cashFlowRes, expenseRes, transactionsRes] = await Promise.all([
        apiClient.get(`/reports/${reportId}/`),
        apiClient.get(`/reports/${reportId}/cash-flow/`),
        apiClient.get(`/reports/${reportId}/expense-breakdown/`),
        apiClient.get(`/reports/${reportId}/transactions/`),
      ]);
      
      report.value = reportRes.data;
      cashFlow.value = cashFlowRes.data;
      expenseBreakdown.value = expenseRes.data;
      transactions.value = transactionsRes.data.results || transactionsRes.data;

      
      if (report.value.status === 'PROCESSING' && !pollingInterval) {
        startPolling(reportId);
      } else if (report.value.status !== 'PROCESSING' && pollingInterval) {
        stopPolling();
      }
      
    } catch (e) {
      error.value = 'No se pudieron cargar los datos del reporte.';
      console.error('Error fetching report data:', e);
      stopPolling();
    } finally {
      loading.value = false;
    }
  }

  async function updateTransactionCategory(reportId, transactionId, newCategory) {
    try {
      const response = await apiClient.patch(
        `/reports/${reportId}/transactions/${transactionId}/`,
        { category: newCategory }
      );
      const txIndex = transactions.value.findIndex(t => t.id === transactionId);
      if (txIndex !== -1) {
        transactions.value[txIndex].category = response.data.category;
      }
    } catch (e) {
      console.error('Error updating category:', e);
      throw e;
    }
  }

  return { 
    report, cashFlow, expenseBreakdown, transactions, loading, error, 
    fetchReportData, 
    updateTransactionCategory,
    stopPolling,
    startPolling
  };
});