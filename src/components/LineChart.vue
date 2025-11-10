<template>
  <Line :data="chartData" :options="chartOptions" />
</template>

<script setup>
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { computed } from 'vue';

// Registrar los componentes de Chart.js que vamos a usar
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Definir las props que el componente espera
const props = defineProps({
  title: String,
  labels: {
    type: Array,
    required: true,
  },
  data: {
    type: Array,
    required: true,
  },
});

// Crear los datos para el gráfico en el formato que espera vue-chartjs
const chartData = computed(() => ({
  labels: props.labels,
  datasets: [
    {
      label: props.title,
      data: props.data,
      fill: false,
      borderColor: '#1ABC9C', // Color secundario
      tension: 0.1,
      pointBackgroundColor: '#1ABC9C',
      pointRadius: 4,
    }
  ]
}));

// Opciones de configuración del gráfico
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        color: '#a0aec0', // Color del texto del eje Y
        callback: (value) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(value)
      },
      grid: {
        color: '#2d3748', // Color de las líneas de la cuadrícula
      }
    },
    x: {
      ticks: {
        color: '#a0aec0', // Color del texto del eje X
      },
      grid: {
        display: false, // Ocultar líneas verticales
      }
    }
  },
  plugins: {
    legend: {
      display: false, // Ocultar la leyenda por ahora
    },
    tooltip: {
      callbacks: {
        label: (context) => {
          let label = context.dataset.label || '';
          if (label) label += ': ';
          if (context.parsed.y !== null) {
            label += new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(context.parsed.y);
          }
          return label;
        }
      }
    }
  }
};
</script>