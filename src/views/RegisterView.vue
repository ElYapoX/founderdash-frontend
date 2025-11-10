<template>
  <div class="login-card">
    <h1 class="title">Crear una Cuenta</h1>
    <p class="subtitle">Únete a FounderDash para empezar a analizar tus finanzas.</p>
    
    <form @submit.prevent="handleRegister" class="login-form">
      <div class="form-group">
        <label for="username">Nombre de Usuario</label>
        <input type="text" id="username" v-model="formData.username" required>
      </div>
      <div class="form-group">
        <label for="email">Correo Electrónico</label>
        <input type="email" id="email" v-model="formData.email" required>
      </div>
      <div class="form-group">
        <label for="password">Contraseña</label>
        <input type="password" id="password" v-model="formData.password" required>
      </div>
      
      <div v-if="registerError" class="error-message">
        {{ registerError }}
      </div>
      
      <button type="submit" class="login-button">Crear Cuenta</button>
    </form>

    <p class="mt-4 text-sm text-slate-400">
      ¿Ya tienes una cuenta? 
      <RouterLink :to="{ name: 'login' }" class="font-medium text-secondary hover:underline">Inicia Sesión</RouterLink>
    </p>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { storeToRefs } from 'pinia';
import { RouterLink } from 'vue-router';

const formData = reactive({
  username: '',
  email: '',
  password: '',
});

const authStore = useAuthStore();
const { registerError } = storeToRefs(authStore);

const handleRegister = () => {
  authStore.register(formData);
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #101c22; /* Fondo oscuro */
  font-family: 'Manrope', sans-serif;
}

.login-card {
  background-color: #1a2a33;
  padding: 2.5rem;
  border-radius: 1rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.title {
  color: #F4F7F6;
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #a0aec0;
  margin-bottom: 2rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  text-align: left;
}

.form-group label {
  display: block;
  color: #cbd5e0;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.form-group input {
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid #2d3748;
  background-color: #101c22;
  color: #F4F7F6;
  font-size: 1rem;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #4A47A3; /* Color primario */
  box-shadow: 0 0 0 2px rgba(74, 71, 163, 0.5);
}

.login-button {
  padding: 0.75rem;
  border: none;
  border-radius: 0.5rem;
  background-color: #4A47A3; /* Color primario */
  color: white;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s;
}

.login-button:hover {
  background-color: #3b3886;
}

.error-message {
  color: #e53e3e;
  background-color: rgba(229, 62, 62, 0.1);
  padding: 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
}
</style>