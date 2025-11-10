<template>
  <div class="login-container">
    <div class="login-card">
      <h1 class="title">Bienvenido a FounderDash</h1>
      <p class="subtitle">Inicia sesión para continuar</p>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">Nombre de Usuario</label>
          <input type="text" id="username" v-model="username" required>
        </div>
        
        <div class="form-group">
          <label for="password">Contraseña</label>
          <input type="password" id="password" v-model="password" required>
        </div>
        
        <!-- Mostrar error si existe -->
        <div v-if="loginError" class="error-message">
          {{ loginError }}
        </div>
        
        <button type="submit" class="login-button">Iniciar Sesión</button>
      </form>
      <p class="mt-4 text-sm text-slate-400">
        ¿No tienes una cuenta? 
        <RouterLink :to="{ name: 'register' }" class="font-medium text-secondary hover:underline">Regístrate</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { storeToRefs } from 'pinia';
import { RouterLink } from 'vue-router';


const username = ref('');
const password = ref('');


const authStore = useAuthStore();


const { loginError } = storeToRefs(authStore);


const handleLogin = () => {
  authStore.login(username.value, password.value);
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
