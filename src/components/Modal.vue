<template>
  <Transition name="modal-fade">
   
    <div v-if="show" 
         class="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
         @click.self="close"> 
      
      <!-- Contenedor del Modal -->
      <div class="bg-slate-800 rounded-xl shadow-xl w-full max-w-md m-4" role="dialog">
        <!-- Encabezado del Modal -->
        <header class="flex items-center justify-between p-4 border-b border-slate-700">
          <h2 class="text-lg font-bold text-white">
            <!-- El título se pasará a través de un slot -->
            <slot name="header">Título por Defecto</slot>
          </h2>
          <button @click="close" class="text-slate-400 hover:text-white">&times;</button>
        </header>
        
        <!-- Cuerpo del Modal -->
        <section class="p-6">
          
          <slot></slot>
        </section>
        
        <!-- Pie del Modal -->
        <footer class="flex justify-end gap-2 p-4 border-t border-slate-700">
          
          <slot name="footer">
            <button @click="close" class="h-10 px-4 font-bold rounded-lg border border-slate-600 hover:bg-slate-700">Cerrar</button>
          </slot>
        </footer>
      </div>

    </div>
  </Transition>
</template>

<script setup>

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
});


const emit = defineEmits(['close']);

const close = () => {
  emit('close'); 
};
</script>

<style scoped>

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>