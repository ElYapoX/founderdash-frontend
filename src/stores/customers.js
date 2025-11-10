import { defineStore } from 'pinia';
import apiClient from '@/services/api';
import { ref } from 'vue';

export const useCustomersStore = defineStore('customers', () => {
  const customers = ref([]);
  const loading = ref(false);
  const error = ref(null);

  const currentCustomer = ref(null);
  const loadingDetail = ref(false);
  const errorDetail = ref(null);

  async function fetchCustomers() {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/customers/');
      customers.value = response.data.results || response.data;
    } catch (e) {
      error.value = 'No se pudieron cargar los clientes.';
      console.error(e);
    } finally {
      loading.value = false;
    }
  }

  async function fetchCustomerDetail(customerId) {
    loadingDetail.value = true;
    errorDetail.value = null;
    currentCustomer.value = null;
    try {
      const response = await apiClient.get(`/customers/${customerId}/`);
      currentCustomer.value = response.data;
    } catch (e) {
      errorDetail.value = 'No se pudo cargar el detalle del cliente.';
      console.error(e);
    } finally {
      loadingDetail.value = false;
    }
  }

  return { customers, loading, error, fetchCustomers, currentCustomer, loadingDetail, errorDetail, fetchCustomerDetail };
});