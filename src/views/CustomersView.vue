<template>
  <div class="space-y-4 md:space-y-8">
    <h1 class="text-2xl font-bold">Mis Clientes</h1>
    
    <div class="rounded-xl border border-slate-700 bg-slate-800/50">
      <div class="p-4">
        <div v-if="loading" class="text-center text-slate-400 py-8">Cargando clientes...</div>
        <div v-else-if="error" class="text-red-400 p-4">{{ error }}</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead class="border-b border-slate-700 text-slate-400">
              <tr>
                <th class="p-2 font-semibold">ID de Cliente</th>
                <th class="p-2 font-semibold">Fecha de Primera Transacción</th>
                <th class="p-2 font-semibold text-right">MRR Actual (Últimos 35 días)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!customers.length">
                <td colspan="3" class="p-4 text-center text-slate-400">No se han identificado clientes.</td>
              </tr>
              <tr v-for="customer in customers" :key="customer.id" class="border-b border-slate-800 hover:bg-slate-800/50">
                <td class="p-2 font-medium">
                  <!-- ESTA ES LA PARTE CLAVE QUE GENERA EL ENLACE -->
                  <RouterLink 
                    :to="{ name: 'customer-detail', params: { id: customer.id } }" 
                    class="hover:text-secondary transition-colors"
                  >
                    {{ customer.external_id }}
                  </RouterLink>
                </td>
                <td class="p-2 text-slate-400">{{ formatDate(customer.first_transaction_date) }}</td>
                <td class="p-2 text-right" :class="customer.current_mrr > 0 ? 'text-green-400' : 'text-slate-400'">
                  {{ formatCurrency(customer.current_mrr) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useCustomersStore } from '@/stores/customers';
import { storeToRefs } from 'pinia';
import { RouterLink } from 'vue-router'; // Importación crucial para los enlaces

const customersStore = useCustomersStore();
const { customers, loading, error } = storeToRefs(customersStore);

// Funciones de ayuda para formatear los datos en la tabla
const formatCurrency = (value) => {
  if (typeof value !== 'number') return 'N/A';
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(value);
};

const formatDate = (value) => {
  if (!value) return 'N/A';
  // Añadir T00:00:00 para evitar problemas de zona horaria con la fecha
  return new Date(value + 'T00:00:00').toLocaleDateString();
};

onMounted(() => {
  customersStore.fetchCustomers();
});
</script>