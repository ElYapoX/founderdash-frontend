<template>
  <div class="rounded-xl border border-slate-700 bg-slate-800/50 p-4 flex flex-col items-center justify-center gap-2">
    <h3 class="text-sm font-medium text-slate-400">{{ title }}</h3>
    <p class="text-3xl font-bold tracking-tighter" :class="valueClass">
      <slot>{{ formattedValue }}</slot>
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue';

// Definimos las "props" que el componente acepta desde fuera
const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: Number,
    required: true,
  },
  format: {
    type: String,
    default: 'currency', // 'currency' o 'percent'
  },
  color: {
    type: String,
    default: 'default', // 'default', 'success', 'danger'
  }
});

// Formateamos el valor numérico a un string legible
const formattedValue = computed(() => {
  if (props.format === 'currency') {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(props.value);
  }
  if (props.format === 'percent') {
    return `${props.value.toFixed(2)}%`;
  }
  return props.value;
});

// Asignamos una clase de color basada en la prop 'color'
const valueClass = computed(() => {
  switch (props.color) {
    case 'success':
      return 'text-green-400';
    case 'danger':
      return 'text-red-400';
    default:
      return 'text-text-dark';
  }
});
</script>