<template>
  <div class="font-display flex min-h-screen w-full flex-col bg-background-dark text-text-dark items-center justify-center p-4">
    <RouterView />
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router';
</script>