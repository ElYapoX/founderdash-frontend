<template>
  <div class="space-y-8">
    <div class="rounded-xl border border-slate-700 bg-slate-800/50">
      <div class="p-4 border-b border-slate-700">
        <h3 class="text-lg font-bold">Conexiones de API</h3>
      </div>
      <div class="p-4">
        <div v-if="loading" class="text-center text-slate-400">Cargando estado...</div>
        <div v-else-if="error" class="text-red-400">{{ error }}</div>
        
        <!-- Estado Conectado -->
        <div v-else-if="isConnected" class="space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h5 class="font-bold text-white">Stripe <span class="px-2 py-1 text-xs font-medium rounded-full bg-green-900/50 text-green-300">Conectado</span></h5>
              <p class="text-sm text-slate-400 mt-1">
                {{ syncStatusText }}
              </p>
            </div>
            <div class="flex gap-2">
              <button @click="handleSync" class="h-10 px-6 bg-secondary text-white font-bold rounded-lg hover:bg-secondary/90 transition-colors" :disabled="isSyncing">
                {{ isSyncing ? 'Sincronizando...' : 'Sincronizar Datos' }}
              </button>
              <button class="h-10 px-6 bg-red-900/50 text-red-300 font-bold rounded-lg hover:bg-red-800/50 transition-colors">
                Desconectar
              </button>
            </div>
          </div>
        </div>

        <!-- Estado No Conectado -->
        <div v-else class="flex justify-between items-center">
          <div>
            <h5 class="font-bold text-white">Stripe</h5>
            <p class="text-sm text-slate-400 mt-1">Sincroniza tus transacciones de ingresos automáticamente.</p>
          </div>
          <a :href="stripeConnectUrl" class="h-10 px-6 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center">
            Conectar con Stripe
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed, onUnmounted } from 'vue';
import { useIntegrationsStore } from '@/stores/integrations';
import { storeToRefs } from 'pinia';

const integrationsStore = useIntegrationsStore();
const { integration, loading, error, isConnected } = storeToRefs(integrationsStore);

// URL del backend para iniciar la conexión. ¡OJO! Esta es una URL de navegación, no de API.
const stripeConnectUrl = 'http://127.0.0.1:8000/settings/integrations/stripe/connect/';

let pollingInterval = null;

const isSyncing = computed(() => integration.value && (integration.value.last_sync_status === 'SYNCING' || integration.value.last_sync_status === 'QUEUED'));

const syncStatusText = computed(() => {
  if (isSyncing.value) return 'Sincronización en progreso...';
  if (integration.value && integration.value.last_successful_sync) {
    return `Última sincronización: ${new Date(integration.value.last_successful_sync).toLocaleString()}`;
  }
  return 'Nunca se ha sincronizado.';
});

const handleSync = async () => {
  await integrationsStore.startSync();
};

// Polling para actualizar el estado de sincronización
const startPolling = () => {
  if (!pollingInterval) {
    pollingInterval = setInterval(() => {
      integrationsStore.fetchStatus();
    }, 5000);
  }
};

const stopPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
};

onMounted(async () => {
  await integrationsStore.fetchStatus();
  if (isSyncing.value) {
    startPolling();
  }
});

// Limpiar el intervalo cuando el componente se destruye para evitar fugas de memoria
onUnmounted(() => {
  stopPolling();
});
</script>