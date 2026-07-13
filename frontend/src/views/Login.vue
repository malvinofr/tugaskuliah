<template>
  <div class="auth-wrapper">
    <div class="auth-card glass-panel">
      <div class="auth-header">
        <div class="auth-logo">♻️</div>
        <h1 class="auth-title">Eco-Share</h1>
        <p class="auth-subtitle">Aplikasi peminjaman barang ramah lingkungan</p>
      </div>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label" for="email">ALAMAT EMAIL</label>
          <input 
            type="email" 
            id="email" 
            v-model="email" 
            class="form-input" 
            placeholder="nama@email.com" 
            required 
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="password">KATA SANDI</label>
          <input 
            type="password" 
            id="password" 
            v-model="password" 
            class="form-input" 
            placeholder="••••••••" 
            required 
          />
        </div>

        <button type="submit" class="btn-primary" :disabled="isLoading">
          <span v-if="isLoading">Memuat...</span>
          <span v-else>Masuk ke Akun</span>
        </button>
      </form>

      <div class="auth-footer">
        Belum punya akun? 
        <span class="auth-link" @click="goToRegister">Daftar sekarang</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import ApiService from '../services/api';
import { showToast } from '../services/notification';

const router = useRouter();
const email = ref('');
const password = ref('');
const isLoading = ref(false);

const handleLogin = async () => {
  isLoading.value = true;
  try {
    const data = await ApiService.login(email.value, password.value);
    showToast(`Selamat datang kembali, ${data.user.nama}!`, 'success');
    router.push({ name: 'Dashboard' });
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    isLoading.value = false;
  }
};

const goToRegister = () => {
  router.push({ name: 'Register' });
};
</script>
