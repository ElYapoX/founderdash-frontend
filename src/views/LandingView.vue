<template>
  <div class="flex flex-col min-h-screen bg-background-dark text-text-dark font-display">
    
    <!-- Barra de Navegación -->
    <header class="py-4 px-6 md:px-10">
      <nav class="flex justify-between items-center max-w-6xl mx-auto">
        <!-- Logo -->
        <a href="/" class="flex items-center gap-2">
          <div class="size-7 text-primary">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="M24 4H6V17.3333V30.6667H24V44H42V30.6667V17.3333H24V4Z" fill="currentColor" fill-rule="evenodd"></path></svg>
          </div>
          <span class="text-xl font-bold">FounderDash</span>
        </a>
        <!-- Botones de Acción -->
        <div class="flex items-center gap-4">
          <RouterLink :to="{ name: 'login' }" class="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Iniciar Sesión
          </RouterLink>
          <RouterLink :to="{ name: 'register' }" class="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors">
            Registrarse Gratis
          </RouterLink>
        </div>
      </nav>
    </header>

    <!-- Sección Hero -->
    <main class="flex-grow flex items-center">
      <div class="max-w-4xl mx-auto text-center py-20 px-6">
        <h1 class="text-4xl md:text-6xl font-black tracking-tighter text-white mb-6">
          La inteligencia financiera para tu startup, sin complicaciones.
        </h1>
        <p class="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          Sube tus reportes, conecta tus datos y obtén las métricas que realmente importan. Deja de adivinar, empieza a decidir.
        </p>
        <RouterLink :to="{ name: 'register' }" class="h-14 px-8 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center text-lg">
          Empieza Gratis
        </RouterLink>
      </div>
    </main>

    <!-- Pie de Página -->
    <footer class="py-6 px-6 md:px-10 text-center text-sm text-slate-500">
      <p>© {{ new Date().getFullYear() }} FounderDash. Todos los derechos reservados.</p>
    </footer>

  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router';
</script>