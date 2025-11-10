<template>
  <Modal :show="show" @close="onCancel">
    <template #header>
      {{ title }}
    </template>
    
    <template #default>
      <p class="text-slate-400">{{ message }}</p>
    </template>
    
    <template #footer>
      <button @click="onCancel" class="h-10 px-4 font-bold rounded-lg border border-slate-600 hover:bg-slate-700">
        Cancelar
      </button>
      <button @click="onConfirm" class="h-10 px-6 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700">
        Confirmar
      </button>
    </template>
  </Modal>
</template>

<script setup>
import Modal from '@/components/Modal.vue';

// Props para personalizar el mensaje
const props = defineProps({
  show: Boolean,
  title: {
    type: String,
    default: 'Confirmar Acción'
  },
  message: {
    type: String,
    default: '¿Estás seguro de que quieres continuar?'
  }
});

// Eventos que el componente emitirá
const emit = defineEmits(['confirm', 'cancel']);

const onConfirm = () => {
  emit('confirm');
};

const onCancel = () => {
  emit('cancel');
};
</script>