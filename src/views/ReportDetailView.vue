<template>
  <div class="space-y-4 md:space-y-8">
    <!-- Encabezado -->
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Detalle del Reporte</h1>
      <div class="flex items-center gap-4">
        <!-- Botón de Re-categorización, solo se muestra si el reporte ha cargado -->
        <button v-if="report" 
                @click="handleRecategorize" 
                class="text-sm text-secondary hover:underline disabled:text-slate-500 disabled:no-underline"
                :disabled="report.status === 'PROCESSING' || loading">
          {{ (report.status === 'PROCESSING' || loading) ? 'Procesando...' : 'Aplicar Reglas' }}
        </button>
        <RouterLink to="/" class="text-sm text-secondary hover:underline">&lt; Volver al Dashboard</RouterLink>
      </div>
    </div>

    <!-- Estados de Carga y Error -->
    <div v-if="loading" class="text-center text-slate-400 py-10">Cargando datos del reporte...</div>
    <div v-else-if="error" class="rounded-xl border bg-red-900/20 border-red-500 p-4 text-red-400">{{ error }}</div>
    
    <!-- Contenido Principal (solo se muestra si el reporte ha cargado) -->
    <div v-else-if="report" class="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
      
      <!-- Gráfico de Flujo de Caja -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4 lg:col-span-2">
        <h3 class="text-lg font-bold mb-4">Flujo de Caja Mensual</h3>
        <div class="h-72">
          <LineChart v-if="cashFlow.labels && cashFlow.labels.length" title="Flujo de Caja" :labels="cashFlow.labels" :data="cashFlow.incomes" />
          <div v-else class="flex items-center justify-center h-full text-slate-400">No hay datos para este gráfico.</div>
        </div>
      </div>
      
      <!-- Gráfico de Desglose de Gastos -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
        <h3 class="text-lg font-bold mb-4">Desglose de Gastos</h3>
        <div class="h-72">
          <DoughnutChart v-if="expenseBreakdown.labels && expenseBreakdown.labels.length" title="Gasto" :labels="expenseBreakdown.labels" :data="expenseBreakdown.data" />
          <div v-else class="flex items-center justify-center h-full text-slate-400">No hay gastos categorizados.</div>
        </div>
      </div>

      <!-- Tabla de Transacciones -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4 lg:col-span-3">
        <h3 class="text-lg font-bold mb-4">Transacciones</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead class="border-b border-slate-700 text-slate-400">
              <tr>
                <th class="p-2 font-semibold">Fecha</th>
                <th class="p-2 font-semibold">Descripción</th>
                <th class="p-2 font-semibold text-right">Monto</th>
                <th class="p-2 font-semibold">Categoría</th>
                <th class="p-2 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!transactions.length">
                <td colspan="5" class="p-4 text-center text-slate-400">No se encontraron transacciones.</td>
              </tr>
              <tr v-for="tx in transactions" :key="tx.id" class="border-b border-slate-800 last:border-b-0 hover:bg-slate-800/50">
                <td class="p-2 text-slate-400">{{ formatDate(tx.transaction_date) }}</td>
                <td class="p-2">{{ tx.description }}</td>
                <td class="p-2 text-right" :class="tx.amount >= 0 ? 'text-green-400' : 'text-red-400'">{{ formatCurrency(tx.amount) }}</td>
                <td class="p-2">{{ tx.category || 'Sin categoría' }}</td>
                <td class="p-2 text-right">
                  <button @click="openEditModal(tx)" class="font-medium text-slate-400 hover:text-white">Editar</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    
    <!-- Estado Inicial antes de la carga -->
    <div v-else class="text-center text-slate-400 py-10">Inicializando...</div>

    <!-- Modal de Edición de Categoría -->
    <Modal :show="isModalOpen" @close="closeModal">
      <template #header>Editar Categoría de Transacción</template>
      <template #default>
        <div v-if="transactionToEdit" class="space-y-4">
          <div><p class="text-sm text-slate-400">Descripción:</p><p class="font-medium">{{ transactionToEdit.description }}</p></div>
          <div><p class="text-sm text-slate-400">Monto:</p><p class="font-medium">{{ formatCurrency(transactionToEdit.amount) }}</p></div>
          <div>
            <label for="categorySelect" class="block text-sm font-medium text-slate-400 mb-1">Asignar Categoría</label>
            <select id="categorySelect" v-model="selectedCategoryName" class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 w-full focus:border-secondary focus:ring-secondary">
              <option value="">-- Sin categoría --</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.name">{{ cat.name }}</option>
            </select>
          </div>
        </div>
      </template>
      <template #footer>
        <button @click="closeModal" class="h-10 px-4 font-bold rounded-lg border border-slate-600 hover:bg-slate-700">Cancelar</button>
        <button @click="handleUpdate" class="h-10 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90">Guardar</button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useReportStore } from '@/stores/report.js';
import { useCategoriesStore } from '@/stores/categories';
import { storeToRefs } from 'pinia';
import { RouterLink } from 'vue-router';
import apiClient from '@/services/api';
import LineChart from '@/components/LineChart.vue';
import DoughnutChart from '@/components/DoughnutChart.vue';
import Modal from '@/components/Modal.vue';

const props = defineProps({ id: { type: String, required: true } });

// Stores
const reportStore = useReportStore();
const { report, cashFlow, expenseBreakdown, transactions, loading, error } = storeToRefs(reportStore);
const categoriesStore = useCategoriesStore();
const { categories } = storeToRefs(categoriesStore);

// --- Lógica de Re-categorización ---
const handleRecategorize = async () => {
  if (confirm("Esto volverá a aplicar tus reglas a todas las transacciones de este reporte.\n¿Deseas continuar?")) {
    try {
      if (report.value) report.value.status = 'PROCESSING';
      await apiClient.post(`/reports/${props.id}/recategorize/`);
      reportStore.startPolling(props.id);
    } catch (e) {
      alert("No se pudo iniciar la re-categorización.");
      await reportStore.fetchReportData(props.id);
    }
  }
};

// --- Lógica del Modal ---
const isModalOpen = ref(false);
const transactionToEdit = ref(null);
const selectedCategoryName = ref('');

const openEditModal = (tx) => {
  transactionToEdit.value = { ...tx };
  selectedCategoryName.value = tx.category || '';
  isModalOpen.value = true;
};
const closeModal = () => { isModalOpen.value = false; };
const handleUpdate = async () => {
  if (transactionToEdit.value) {
    try {
      await reportStore.updateTransactionCategory(props.id, transactionToEdit.value.id, selectedCategoryName.value);
      closeModal();
    } catch (e) {
      alert("No se pudo actualizar la categoría.");
    }
  }
};

// --- Formateadores ---
const formatCurrency = (value) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(value);
const formatDate = (value) => new Date(value + 'T00:00:00').toLocaleDateString();

// --- Ciclo de Vida ---
onMounted(() => {
  reportStore.fetchReportData(props.id);
  categoriesStore.fetchCategories();
});
onUnmounted(() => {
  reportStore.stopPolling();
});
</script>