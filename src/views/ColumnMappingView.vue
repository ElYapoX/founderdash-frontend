<template>
  <div class="max-w-4xl mx-auto">
    <h1 class="text-2xl font-bold mb-2">Paso 2: Mapea las Columnas</h1>
    <p class="text-slate-400 mb-6">Indica qué columnas de tu archivo corresponden a nuestros campos requeridos para el análisis.</p>

    <div v-if="loading" class="text-center text-slate-400">Cargando vista previa...</div>
    <div v-else-if="error" class="rounded-xl border bg-red-900/20 border-red-500 p-4 text-red-400">{{ error }}</div>
    
    <div v-else class="space-y-8">
      <!-- Formulario de Mapeo -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50">
        <div class="p-4 border-b border-slate-700">
          <h3 class="text-lg font-bold">Campos Requeridos</h3>
        </div>
        <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            <label for="customer_id_select" class="font-medium">ID de Cliente</label>
            <select id="customer_id_select" v-model="mapping.customer_id" class="md:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 focus:border-secondary focus:ring-secondary" required>
              <option value="" disabled>Selecciona una columna...</option>
              <option v-for="col in columns" :key="col" :value="col">{{ col }}</option>
            </select>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            <label for="date_select" class="font-medium">Fecha de Transacción</label>
            <select id="date_select" v-model="mapping.date" class="md:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 focus:border-secondary focus:ring-secondary" required>
              <option value="" disabled>Selecciona una columna...</option>
              <option v-for="col in columns" :key="col" :value="col">{{ col }}</option>
            </select>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            <label for="amount_select" class="font-medium">Monto</label>
            <select id="amount_select" v-model="mapping.amount" class="md:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 focus:border-secondary focus:ring-secondary" required>
              <option value="" disabled>Selecciona una columna...</option>
              <option v-for="col in columns" :key="col" :value="col">{{ col }}</option>
            </select>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            <label for="description_select" class="font-medium">Descripción (Opcional)</label>
            <select id="description_select" v-model="mapping.description" class="md:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 focus:border-secondary focus:ring-secondary">
              <option value="">-- No mapear --</option>
              <option v-for="col in columns" :key="col" :value="col">{{ col }}</option>
            </select>
          </div>
          <div class="pt-4">
            <button type="submit" :disabled="isProcessing" class="w-full h-12 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:bg-slate-600">
              {{ isProcessing ? 'Procesando...' : 'Procesar Reporte' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Vista Previa de Datos -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50">
        <div class="p-4 border-b border-slate-700">
          <h3 class="text-lg font-bold">Vista Previa de Datos</h3>
        </div>
        <div class="overflow-x-auto p-4">
          <table class="w-full text-sm text-left">
            <thead class="text-slate-400">
              <tr>
                <th v-for="col in columns" :key="col" class="p-2 font-semibold">{{ col }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in previewData" :key="index" class="border-b border-slate-800">
                <td v-for="col in columns" :key="col" class="p-2">{{ row[col] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import apiClient from '@/services/api';

const props = defineProps({
  id: { type: String, required: true },
});

const router = useRouter();

// Estado del componente
const columns = ref([]);
const previewData = ref([]);
const loading = ref(true);
const isProcessing = ref(false);
const error = ref(null);

const mapping = reactive({
  customer_id: '',
  date: '',
  amount: '',
  description: '',
});

// Cargar datos de la vista previa
onMounted(async () => {
  try {
    const response = await apiClient.get(`/reports/${props.id}/preview/`);
    columns.value = response.data.columns;
    previewData.value = response.data.preview_data;
  } catch (e) {
    console.error('Error al cargar la vista previa:', e);
    error.value = 'No se pudo cargar la vista previa del archivo.';
  } finally {
    loading.value = false;
  }
});

// Enviar el mapeo y procesar
const handleSubmit = async () => {
  isProcessing.value = true;
  error.value = null;

  // Filtrar el objeto de mapeo para no enviar campos vacíos (como la descripción opcional)
  const finalMapping = Object.entries(mapping)
    .filter(([key, value]) => value)
    .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {});

  try {
    await apiClient.post(`/reports/${props.id}/process/`, {
      column_mapping: finalMapping,
    });
    // Si tiene éxito, redirigir al dashboard
    router.push({ name: 'dashboard' });
  } catch (e) {
    console.error('Error al procesar el reporte:', e);
    error.value = 'Ocurrió un error al iniciar el procesamiento.';
  } finally {
    isProcessing.value = false;
  }
};
</script>