<template>
  <div class="font-display flex min-h-screen w-full flex-col bg-background-dark text-text-dark">
    <!-- BARRA LATERAL DE NAVEGACIÓN -->
    <aside class="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r border-slate-700 bg-background-dark sm:flex">
      <nav class="flex flex-col items-center gap-4 px-2 sm:py-5">
        <RouterLink to="/" class="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-white md:h-8 md:w-8 md:text-base">
          <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-all group-hover:scale-110"><path clip-rule="evenodd" d="M24 4H6V17.3333V30.6667H24V44H42V30.6667V17.3333H24V4Z" fill="currentColor" fill-rule="evenodd"></path></svg>
          <span class="sr-only">FounderDash</span>
        </RouterLink>
        <RouterLink :to="{ name: 'dashboard' }" class="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-white md:h-8 md:w-8" title="Dashboard" active-class="bg-slate-800 text-white">
          <span class="material-symbols-outlined">dashboard</span>
        </RouterLink>
        <RouterLink :to="{ name: 'reports' }" class="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-white md:h-8 md:w-8" title="Reportes" active-class="bg-slate-800 text-white">
          <span class="material-symbols-outlined">assessment</span>
        </RouterLink>
        <RouterLink to="/customers" class="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-white md:h-8 md:w-8" title="Clientes" active-class="bg-slate-800 text-white">
          <span class="material-symbols-outlined">groups</span>
        </RouterLink>
      </nav>
      <nav class="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
        <RouterLink to="/settings" class="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-white md:h-8 md:w-8" title="Ajustes" active-class="bg-slate-800 text-white">
          <span class="material-symbols-outlined">settings</span>
        </RouterLink>
      </nav>
    </aside>

    <!-- CONTENIDO PRINCIPAL -->
    <div class="flex flex-col sm:gap-4 sm:py-4 sm:pl-60">
      <header class="sticky top-0 z-30 flex h-14 items-center justify-end gap-4 border-b border-slate-700 bg-background-dark/95 px-4 backdrop-blur-xl sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
        <!-- Menú de Usuario -->
        <div class="relative group">
          <button class="flex items-center gap-2">
            <span class="hidden md:inline text-sm font-medium">Usuario</span>
            <span class="material-symbols-outlined">expand_more</span>
          </button>
          <div class="absolute right-0 mt-2 w-48 bg-slate-800 rounded-lg shadow-xl z-10 hidden group-hover:block border border-slate-700">
            <a @click="handleLogout" class="block px-4 py-2 text-sm text-gray-200 hover:bg-slate-700 cursor-pointer">Cerrar Sesión</a>
          </div>
        </div>
      </header>
      <main class="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import 'material-symbols/outlined.css';

const authStore = useAuthStore();
const handleLogout = () => {
  authStore.logout();
};
</script>