<template>
  <div class="space-y-8">
    <!-- Lista de Reglas -->
    <div class="rounded-xl border border-slate-700 bg-slate-800/50">
      <div class="p-4 border-b border-slate-700">
        <h3 class="text-lg font-bold">Reglas de Auto-Categorización</h3>
      </div>
      <div class="p-4">
        <div v-if="rulesLoading" class="text-center text-slate-400">Cargando reglas...</div>
        <div v-else-if="rulesError" class="text-red-400">{{ rulesError }}</div>
        <table v-else class="w-full text-sm text-left">
          <thead class="border-b border-slate-700 text-slate-400">
            <tr>
              <th class="p-2 font-semibold">Palabra Clave (Keyword)</th>
              <th class="p-2 font-semibold">Categoría Asignada</th>
              <th class="p-2 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!rules.length">
              <td colspan="3" class="p-4 text-center text-slate-400">No has creado ninguna regla.</td>
            </tr>
            <tr v-for="rule in rules" :key="rule.id" class="border-b border-slate-800">
              <td class="p-2">{{ rule.keyword }}</td>
              <td class="p-2">{{ rule.category.name }}</td>
              <td class="p-2 text-right">
                <button @click="handleDelete(rule)" class="text-red-400 hover:text-red-300">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Formulario para Añadir Regla -->
    <div class="rounded-xl border border-slate-700 bg-slate-800/50">
      <div class="p-4 border-b border-slate-700">
        <h3 class="text-lg font-bold">Añadir Nueva Regla</h3>
      </div>
      <form @submit.prevent="handleCreate" class="p-4 space-y-4">
        <div>
          <label for="newRuleKeyword" class="block text-sm font-medium text-slate-400 mb-1">Si la descripción contiene...</label>
          <input id="newRuleKeyword" v-model="newRule.keyword" type="text" placeholder="Ej: AWS, Stripe, Google" class="bg-slate-900 border border-slate-700 rounded-md px-3 py-2 w-full focus:border-secondary focus:ring-secondary" required>
        </div>
        <div>
          <label for="newRuleCategory" class="block text-sm font-medium text-slate-400 mb-1">...asignar la categoría:</label>
          <select id="newRuleCategory" v-model="newRule.category_id" class="bg-slate-900 border border-slate-700 rounded-md px-3 py-2 w-full focus:border-secondary focus:ring-secondary" required>
            <option value="" disabled>Selecciona una categoría...</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>
        <button type="submit" class="w-full h-10 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors">
          Crear Regla
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue';
import { useRulesStore } from '@/stores/rules';
import { useCategoriesStore } from '@/stores/categories';
import { storeToRefs } from 'pinia';

// Store de Reglas
const rulesStore = useRulesStore();
const { rules, loading: rulesLoading, error: rulesError } = storeToRefs(rulesStore);

// Store de Categorías (para el desplegable)
const categoriesStore = useCategoriesStore();
const { categories } = storeToRefs(categoriesStore);

// Estado local para el formulario
const newRule = reactive({
  keyword: '',
  category_id: ''
});

// --- Métodos de Interacción ---

const handleCreate = async () => {
  if (!newRule.keyword || !newRule.category_id) {
    alert('Ambos campos son obligatorios.');
    return;
  }
  try {
    await rulesStore.createRule({ ...newRule });
    newRule.keyword = '';
    newRule.category_id = '';
  } catch (e) {
    alert('Error al crear la regla. ¿Quizás esa palabra clave ya existe?');
  }
};

const handleDelete = async (rule) => {
  if (confirm(`¿Estás seguro de que quieres eliminar la regla para "${rule.keyword}"?`)) {
    try {
      await rulesStore.deleteRule(rule.id);
    } catch (e) {
      alert('No se pudo eliminar la regla.');
    }
  }
};

// Cargar datos iniciales
onMounted(() => {
  rulesStore.fetchRules();
  categoriesStore.fetchCategories(); // Cargar categorías para el formulario
});
</script>