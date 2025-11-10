<template>
  <div class="max-w-2xl mx-auto">
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-2xl font-bold">Subir Nuevo Reporte Financiero</h1>
      <RouterLink to="/" class="text-sm text-secondary hover:underline">&lt; Volver al Dashboard</RouterLink>
    </div>

    <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
      <form @submit.prevent="handleSubmit">
        <div class="space-y-6">
          <!-- Campo para el Nombre del Reporte -->
          <div>
            <label for="reportName" class="block text-sm font-medium text-slate-400 mb-1">Nombre del Reporte</label>
            <input id="reportName" v-model="reportName" type="text" placeholder="Ej: Reporte Q4 2025"
                   class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 w-full focus:border-secondary focus:ring-secondary" required>
          </div>

          <!-- Campo para el Archivo CSV -->
          <div>
            <label for="sourceFile" class="block text-sm font-medium text-slate-400 mb-1">Archivo CSV</label>
            <input id="sourceFile" @change="handleFileChange" type="file" accept=".csv"
                   class="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary/30" required>
          </div>
          
          <!-- Mensaje de Error -->
          <div v-if="error" class="rounded-md bg-red-900/50 p-3 text-sm text-red-300">
            {{ error }}
          </div>

          <!-- Botón de Envío -->
          <button type="submit" :disabled="loading" class="w-full h-12 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center">
            <span v-if="loading">Subiendo...</span>
            <span v-else>Siguiente: Mapear Columnas</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import apiClient from '@/services/api';

const router = useRouter();

// Estado del componente
const reportName = ref('');
const sourceFile = ref(null);
const loading = ref(false);
const error = ref(null);

// Maneja la selección del archivo
const handleFileChange = (event) => {
  sourceFile.value = event.target.files[0];
};

// Maneja el envío del formulario
const handleSubmit = async () => {
  if (!reportName.value || !sourceFile.value) {
    error.value = 'Por favor, completa ambos campos.';
    return;
  }

  loading.value = true;
  error.value = null;

  // FormData es necesario para enviar archivos
  const formData = new FormData();
  formData.append('report_name', reportName.value);
  formData.append('source_file', sourceFile.value);

  try {
    const response = await apiClient.post('/reports/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // Si tiene éxito, redirige a la página de mapeo
    const newReportId = response.data.id;
    router.push({ name: 'report-mapping', params: { id: newReportId } });
    
  } catch (e) {
    console.error('Error al subir el archivo:', e);
    error.value = 'Ocurrió un error al subir el archivo. Por favor, inténtalo de nuevo.';
  } finally {
    loading.value = false;
  }
};
</script>