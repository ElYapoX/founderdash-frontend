<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
    <!-- Menú de Navegación de Ajustes -->
    <aside class="md:col-span-1">
      <nav class="space-y-1">
        <RouterLink to="/settings/categories" class="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-400 transition-all hover:text-white" active-class="bg-slate-800 text-white">
          Gestionar Categorías
        </RouterLink>
        <RouterLink to="/settings/rules" class="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-400 transition-all hover:text-white" active-class="bg-slate-800 text-white">
          Gestionar Reglas
        </RouterLink>
        <RouterLink to="/settings/integrations" class="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-400 transition-all hover:text-white" active-class="bg-slate-800 text-white">
          Integraciones
        </RouterLink>
      </nav>
    </aside>

    <!-- Contenido de la página de ajustes actual -->
    <main class="md:col-span-3">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>