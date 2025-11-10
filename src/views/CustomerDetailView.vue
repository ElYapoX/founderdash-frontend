<template>
  <div class="space-y-4 md:space-y-8">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold" v-if="currentCustomer">Detalle de Cliente: {{ currentCustomer.external_id }}</h1>
      <h1 class="text-2xl font-bold" v-else>Cargando...</h1>
      <RouterLink to="/customers" class="text-sm text-secondary hover:underline">&lt; Volver a la Lista</RouterLink>
    </div>

    <div v-if="loadingDetail" class="text-center text-slate-400 py-10">Cargando datos del cliente...</div>
    <div v-else-if="errorDetail" class="rounded-xl border bg-red-900/20 border-red-500 p-4 text-red-400">{{ errorDetail }}</div>

    <div v-else-if="currentCustomer" class="space-y-8">
      <!-- KPIs del Cliente -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
        <KpiCard title="MRR Actual" :value="currentCustomer.current_mrr" />
        <KpiCard title="LTV (Valor Total Pagado)" :value="currentCustomer.ltv" color="success" />
      </div>

      <!-- Tabla de Transacciones -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
        <h3 class="text-lg font-bold mb-4">Historial de Transacciones</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead class="border-b border-slate-700 text-slate-400">
              <tr>
                <th class="p-2 font-semibold">Fecha</th>
                <th class="p-2 font-semibold">Descripción</th>
                <th class="p-2 font-semibold">Categoría</th>
                <th class="p-2 font-semibold text-right">Monto</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tx in currentCustomer.transactions" :key="tx.id" class="border-b border-slate-800">
                <td class="p-2 text-slate-400">{{ formatDate(tx.transaction_date) }}</td>
                <td class="p-2">{{ tx.description }}</td>
                <td class="p-2">{{ tx.category || 'Sin categoría' }}</td>
                <td class="p-2 text-right" :class="tx.amount >= 0 ? 'text-green-400' : 'text-red-400'">
                  {{ formatCurrency(tx.amount) }}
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
import { RouterLink } from 'vue-router';
import KpiCard from '@/components/KpiCard.vue'; // Reutilizamos el KpiCard

const props = defineProps({ id: { type: String, required: true } });
const customersStore = useCustomersStore();
const { currentCustomer, loadingDetail, errorDetail } = storeToRefs(customersStore);

// Formateadores
const formatCurrency = (value) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(value);
const formatDate = (value) => value ? new Date(value + 'T00:00:00').toLocaleDateString() : 'N/A';

onMounted(() => {
  customersStore.fetchCustomerDetail(props.id);
});
</script>