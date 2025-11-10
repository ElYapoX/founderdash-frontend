<template>
  <div class="space-y-8">
    <!-- Lista de Categorías -->
    <div class="rounded-xl border border-slate-700 bg-slate-800/50">
      <div class="p-4 border-b border-slate-700">
        <h3 class="text-lg font-bold">Categorías Existentes</h3>
      </div>
      <div class="p-4">
        <div v-if="loading" class="text-center text-slate-400 py-4">Cargando categorías...</div>
        <div v-else-if="error" class="text-red-400">{{ error }}</div>
        <table v-else class="w-full text-sm text-left">
          <tbody>
            <tr v-if="!categories.length">
              <td class="p-2 text-center text-slate-400">No has creado ninguna categoría.</td>
            </tr>
            <tr v-for="category in categories" :key="category.id" class="border-b border-slate-800 last:border-b-0">
              <td class="p-2">{{ category.name }}</td>
              <td class="p-2 text-right space-x-4">
                <button @click="openEditModal(category)" class="font-medium text-slate-400 hover:text-white transition-colors">Editar</button>
                <button @click="handleDelete(category)" class="font-medium text-red-400 hover:text-red-300 transition-colors">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Formulario para Añadir Categoría -->
    <div class="rounded-xl border border-slate-700 bg-slate-800/50">
      <div class="p-4 border-b border-slate-700">
        <h3 class="text-lg font-bold">Añadir Nueva Categoría</h3>
      </div>
      <form @submit.prevent="handleCreate" class="p-4 space-y-4">
        <div>
          <label for="newCategoryName" class="sr-only">Nombre de la categoría</label>
          <input id="newCategoryName" v-model="newCategoryName" type="text" placeholder="Nombre de la nueva categoría" class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 w-full focus:border-secondary focus:ring-secondary">
        </div>
        <button type="submit" class="w-full h-10 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors">
          Crear Categoría
        </button>
      </form>
    </div>

    <!-- Modal de Edición -->
    <Modal :show="isModalOpen" @close="closeModal">
      <template #header>
        Editar Categoría
      </template>
      
      <template #default>
        <form @submit.prevent="handleUpdate" v-if="categoryToEdit">
          <div>
            <label for="editCategoryName" class="block text-sm font-medium text-slate-400 mb-1">Nombre de la Categoría</label>
            <input id="editCategoryName" v-model="categoryToEdit.name" type="text" 
                   class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 w-full focus:border-secondary focus:ring-secondary"
                   v-focus>
          </div>
        </form>
      </template>
      
      <template #footer>
        <button @click="closeModal" class="h-10 px-4 font-bold rounded-lg border border-slate-600 hover:bg-slate-700 transition-colors">Cancelar</button>
        <button @click="handleUpdate" class="h-10 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors">Guardar Cambios</button>
      </template>
    </Modal>

  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useCategoriesStore } from '@/stores/categories';
import { storeToRefs } from 'pinia';
import Modal from '@/components/Modal.vue';

// Directiva para auto-enfocar el input del modal
const vFocus = { mounted: (el) => el.focus() };

// Store de Pinia
const categoriesStore = useCategoriesStore();
const { categories, loading, error } = storeToRefs(categoriesStore);

// Estado local para el formulario de creación
const newCategoryName = ref('');

// Estado local para el modal de edición
const isModalOpen = ref(false);
const categoryToEdit = ref(null);

// --- Métodos de Interacción ---

const handleCreate = async () => {
  if (!newCategoryName.value.trim()) return;
  try {
    await categoriesStore.createCategory(newCategoryName.value);
    newCategoryName.value = ''; // Limpiar el input
  } catch (e) {
    alert('Error al crear la categoría. ¿Quizás ya existe?');
  }
};

const handleDelete = async (category) => {
  if (confirm(`¿Estás seguro de que quieres eliminar la categoría "${category.name}"?`)) {
    try {
      await categoriesStore.deleteCategory(category.id);
    } catch (e) {
      if (e.response && e.response.data.error) {
        alert(e.response.data.error);
      } else {
        alert('No se pudo eliminar la categoría.');
      }
    }
  }
};

const openEditModal = (category) => {
  // Creamos una copia para poder cancelar la edición sin afectar el estado original
  categoryToEdit.value = { ...category }; 
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  categoryToEdit.value = null;
};

const handleUpdate = async () => {
  if (categoryToEdit.value && categoryToEdit.value.name.trim()) {
    try {
      await categoriesStore.updateCategory(categoryToEdit.value.id, categoryToEdit.value.name.trim());
      closeModal();
    } catch(e) {
      alert('Error al actualizar la categoría.');
    }
  }
};

// Cargar datos iniciales al montar el componente
onMounted(() => {
  categoriesStore.fetchCategories();
});
</script>