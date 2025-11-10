import { defineStore } from 'pinia';
import apiClient from '@/services/api';
import { ref } from 'vue';

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function fetchCategories() {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.get('/categories/');
      categories.value = response.data.results || response.data;
    } catch (e) {
      error.value = 'No se pudieron cargar las categorías.';
      console.error(e);
    } finally {
      loading.value = false;
    }
  }

  async function createCategory(name) {
    await apiClient.post('/categories/', { name });
    await fetchCategories(); // Recargar la lista después de crear
  }
  
  async function updateCategory(id, newName) {
    await apiClient.patch(`/categories/${id}/`, { name: newName });
    // Actualizar localmente para una respuesta más rápida de la UI
    const index = categories.value.findIndex(c => c.id === id);
    if (index !== -1) categories.value[index].name = newName;
  }
  
  async function deleteCategory(id) {
    await apiClient.delete(`/categories/${id}/`);
    categories.value = categories.value.filter(c => c.id !== id);
  }

  return { categories, loading, error, fetchCategories, createCategory, updateCategory, deleteCategory };
});