<template>
  <div id="dashboard-content" class="space-y-4 md:space-y-8">
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold">Dashboard</h1>
      <div>
        <button @click="exportToPdf" class="h-10 px-6 bg-slate-700 text-white font-bold rounded-lg hover:bg-slate-600 transition-colors mr-4">Exportar a PDF</button>
        <button @click="handleLogout" class="h-10 px-6 text-slate-400 font-bold rounded-lg hover:bg-slate-800 transition-colors">Cerrar Sesión</button>
      </div>
    </div>

    <div v-if="metricsLoading || reportsLoading" class="text-center text-slate-400 py-10">Cargando dashboard...</div>
    <div v-else-if="metricsError || reportsError" class="rounded-xl border bg-red-900/20 border-red-500 p-4 text-red-400">{{ metricsError || reportsError }}</div>

    <div v-else class="grid gap-4 md:gap-8">
      <!-- Sección de Tarjetas de KPI -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard title="Ingreso Total" :value="summary.total_income" color="success" />
        <KpiCard title="Gasto Total" :value="summary.total_expense" color="danger" />
        <KpiCard title="Beneficio / Pérdida" :value="summary.net_profit" :color="summary.net_profit >= 0 ? 'success' : 'danger'" />
        <KpiCard title="MRR Actual" :value="latestSaaS.mrr" />
        <KpiCard title="Tasa de Abandono" :value="latestSaaS.churn_rate" format="percent" color="danger" />
      </div>
      
      <!-- Gráfico de MRR -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
        <h3 class="text-lg font-bold text-text-dark mb-4">Crecimiento del MRR</h3>
        <div class="h-72">
           <LineChart v-if="mrrGrowth.labels && mrrGrowth.labels.length" title="MRR Total" :labels="mrrGrowth.labels" :data="mrrGrowth.data" />
           <div v-else class="flex items-center justify-center h-full text-slate-400">No hay datos de MRR para mostrar.</div>
        </div>
      </div>
      
      <!-- Card de Reportes Recientes -->
      <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-bold text-text-dark">Reportes Recientes</h3>
          <RouterLink :to="{ name: 'reports' }" class="text-sm text-secondary hover:underline">Ver todos</RouterLink>
        </div>
        <div v-if="reportsLoading && !recentReports.length" class="text-slate-400">Cargando...</div>
        <div v-else class="space-y-2">
          <div v-if="!recentReports.length" class="text-slate-400 text-center py-4">No hay reportes recientes.</div>
          <div v-for="report in recentReports" :key="report.id" class="flex justify-between items-center p-2 rounded-lg hover:bg-slate-800">
            <RouterLink :to="{ name: 'report-detail', params: { id: report.id } }" class="font-medium hover:text-secondary">{{ report.report_name }}</RouterLink>
            <span class="px-2 py-1 text-xs font-medium rounded-full" :class="getStatusClass(report.status)">{{ report.status }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed, onUnmounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth.js';
import { useMetricsStore } from '@/stores/metrics';
import { useReportsStore } from '@/stores/reports.js';
import { storeToRefs } from 'pinia';
import KpiCard from '@/components/KpiCard.vue';
import LineChart from '@/components/LineChart.vue';
import html2pdf from 'html2pdf.js';

let mrrChartInstance = null;

// Stores
const authStore = useAuthStore();
const metricsStore = useMetricsStore();
const reportsStore = useReportsStore();

// Reactividad
const { summary, latestSaaS, mrrGrowth, loading: metricsLoading, error: metricsError } = storeToRefs(metricsStore);
const { reports, loading: reportsLoading, error: reportsError } = storeToRefs(reportsStore);

const recentReports = computed(() => Array.isArray(reports.value) ? reports.value.slice(0, 5) : []);

// --- Acciones ---
const handleLogout = () => {
  authStore.logout();
};

const exportToPdf = async () => {
  const exportButton = document.getElementById('exportPdfButton'); // Asumimos que el botón tiene este ID.
  if (exportButton) {
      exportButton.disabled = true;
      exportButton.textContent = 'Generando PDF...';
  }

  const printCssModule = await import('@/assets/print.css?raw');
  const printCssText = printCssModule.default;

  const styleElement = document.createElement('style');
  styleElement.id = 'print-styles';
  styleElement.textContent = printCssText;
  document.head.appendChild(styleElement);

  document.body.classList.add('exporting-pdf');

  // Desactivar animaciones para una captura limpia
  if (mrrChartInstance) mrrChartInstance.options.animation = false;
  if (mrrChartInstance) mrrChartInstance.update();

  const element = document.getElementById('dashboard-content');

  const opt = {
    margin: 0.5,
    filename: `founderdash_reporte_${new Date().toISOString().slice(0,10)}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
  };
  
  setTimeout(() => {
    html2pdf().from(element).set(opt).save().finally(() => {
      if (exportButton) {
        exportButton.disabled = false;
        exportButton.textContent = 'Exportar a PDF';
      }
      document.body.classList.remove('exporting-pdf');
      const styles = document.getElementById('print-styles');
      if (styles) styles.remove();
      
    });
  }, 500);
};


// --- Funciones de Ayuda ---
const getStatusClass = (status) => {
  const classes = {
    COMPLETED: 'bg-green-900/50 text-green-300',
    PROCESSING: 'bg-blue-900/50 text-blue-300',
    PENDING: 'bg-yellow-900/50 text-yellow-300',
    FAILED: 'bg-red-900/50 text-red-300',
  };
  return classes[status] || 'bg-slate-700 text-slate-300';
};

onMounted(() => {
  metricsStore.fetchAllMetrics();
  reportsStore.fetchReports();
});

onUnmounted(() => {
  // Asumimos que el store de reports expone una forma de detener el polling
  // reportsStore.stopPolling(); // Esto sería ideal
});
</script>