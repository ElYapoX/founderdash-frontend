<template>
  <div class="space-y-4 md:space-y-8">
    <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
      <h1 class="text-2xl font-bold">Mis Reportes</h1>
      <RouterLink :to="{ name: 'report-upload' }" class="h-10 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 flex items-center justify-center">
        Subir Nuevo Reporte
      </RouterLink>
    </div>

    <!-- Controles de Filtro y Búsqueda -->
    <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
      <input type="search" v-model="search" placeholder="Buscar por nombre..." class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 w-full focus:border-secondary focus:ring-secondary">
    </div>

    <!-- Tabla de Reportes -->
    <div class="rounded-xl border border-slate-700 bg-slate-800/50">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="border-b border-slate-700 text-slate-400">
            <tr>
              <th class="p-2 font-semibold">Nombre del Reporte</th>
              <th class="p-2 font-semibold">Fecha de Subida</th>
              <th class="p-2 font-semibold">Estado</th>
              <th class="p-2 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody v-if="reports">
            <tr v-if="loading"><td colspan="4" class="p-8 text-center text-slate-400">Cargando reportes...</td></tr>
            <tr v-else-if="error"><td colspan="4" class="p-8 text-center text-red-400">{{ error }}</td></tr>
            <tr v-else-if="!reports.length"><td colspan="4" class="p-8 text-center text-slate-400">No se encontraron reportes.</td></tr>
            <tr v-for="report in reports" :key="report.id" class="border-b border-slate-800 last:border-b-0 hover:bg-slate-800">
              <td class="p-2 font-medium">
                <RouterLink :to="{ name: 'report-detail', params: { id: report.id } }" class="hover:text-secondary">{{ report.report_name }}</RouterLink>
              </td>
              <td class="p-2 text-slate-400">{{ new Date(report.uploaded_at).toLocaleDateString() }}</td>
              <td class="p-2"><span class="px-2 py-1 text-xs font-medium rounded-full" :class="getStatusClass(report.status)">{{ report.status }}</span></td>
              <td class="p-2 text-right space-x-4">
                <button @click="openEditModal(report)" class="font-medium text-slate-400 hover:text-white">Editar</button>
                <button @click="openConfirmModal(report)" class="font-medium text-red-400 hover:text-red-300">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Controles de Paginación -->
    <div v-if="!loading && pagination && pagination.count > reports.length" class="flex justify-between items-center text-sm text-slate-400">
      <button @click="changePage(currentPage - 1)" :disabled="!pagination.previous" class="px-3 py-1 rounded-lg disabled:opacity-50 hover:bg-slate-700">Anterior</button>
      <span>Página {{ currentPage }} de {{ totalPages }}</span>
      <button @click="changePage(currentPage + 1)" :disabled="!pagination.next" class="px-3 py-1 rounded-lg disabled:opacity-50 hover:bg-slate-700">Siguiente</button>
    </div>

    <!-- Modal de Edición de Nombre -->
    <Modal :show="isModalOpen" @close="closeModal">
      <template #header>Editar Nombre del Reporte</template>
      <template #default>
        <form @submit.prevent="handleUpdate" v-if="reportToEdit">
          <div>
            <label for="editReportName" class="block text-sm font-medium text-slate-400 mb-1">Nuevo Nombre</label>
            <input id="editReportName" v-model="reportToEdit.report_name" type="text" class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 w-full focus:border-secondary focus:ring-secondary" v-focus>
          </div>
        </form>
      </template>
      <template #footer>
        <button @click="closeModal" class="h-10 px-4 font-bold rounded-lg border border-slate-600 hover:bg-slate-700">Cancelar</button>
        <button @click="handleUpdate" class="h-10 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90">Guardar</button>
      </template>
    </Modal>
    <ConfirmModal 
      :show="isConfirmModalOpen"
      title="Confirmar Eliminación"
      :message="`¿Estás seguro de que quieres eliminar el reporte '${reportToDelete?.report_name}'?`"
      @confirm="confirmDelete"
      @cancel="closeConfirmModal"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue';
import { useReportsStore } from '@/stores/reports.js';
import { useReportActionsStore } from '@/stores/reportActions.js';
import { storeToRefs } from 'pinia';
import { RouterLink } from 'vue-router';
import { debounce } from 'lodash-es';
import Modal from '@/components/Modal.vue';
import ConfirmModal from '../components/ConfirmModal.vue';

const vFocus = { mounted: (el) => el.focus() };
// Stores
const reportsStore = useReportsStore();
const reportActionsStore = useReportActionsStore();
const { reports, pagination, loading, error } = storeToRefs(reportsStore);

// Estado local
const search = ref('');
const currentPage = ref(1);
const isModalOpen = ref(false);
const reportToEdit = ref(null);
const isConfirmModalOpen = ref(false);
const reportToDelete = ref(null);
// Paginación y carga
const totalPages = computed(() => (pagination.value ? Math.ceil(pagination.value.count / 10) : 1));

const loadData = () => {
  reportsStore.fetchReports({ page: currentPage.value, search: search.value });
};

const changePage = (page) => {
  if (page > 0 && page <= totalPages.value) {
    currentPage.value = page;
    loadData();
  }
};

watch(search, debounce(() => {
  currentPage.value = 1;
  loadData();
}, 300));

onMounted(loadData);
// Lógica de Modales
const openEditModal = (report) => {
  reportToEdit.value = { ...report };
  isModalOpen.value = true;
};
const closeModal = () => {
  isModalOpen.value = false;
  reportToEdit.value = null;
};
const handleUpdate = async () => {
  if (reportToEdit.value && reportToEdit.value.report_name.trim()) {
    try {
      await reportActionsStore.updateReportName(reportToEdit.value.id, reportToEdit.value.report_name.trim());
      await loadData();
      closeModal();
    } catch (e) {
      alert("Error al actualizar el reporte.");
    }
  }
};
const openConfirmModal = (report) => {
  reportToDelete.value = report;
  isConfirmModalOpen.value = true;
};

const closeConfirmModal = () => {
  isConfirmModalOpen.value = false;
  reportToDelete.value = null;
};

const confirmDelete = async () => {
  if (reportToDelete.value) {
    try {
      await reportActionsStore.deleteReport(reportToDelete.value.id);
      await reportsStore.fetchReports({ page: currentPage.value, search: search.value });
      closeConfirmModal();
    } catch (e) {
      alert("Error al eliminar el reporte.");
      closeConfirmModal();
    }
  }
};

const getStatusClass = (status) => {
  const classes = {
    COMPLETED: 'bg-green-900/50 text-green-300',
    PROCESSING: 'bg-blue-900/50 text-blue-300',
    PENDING: 'bg-yellow-900/50 text-yellow-300',
    FAILED: 'bg-red-900/50 text-red-300',
  };
  return classes[status] || 'bg-slate-700 text-slate-300';
};
</script>