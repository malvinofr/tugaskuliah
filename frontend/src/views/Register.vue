<template>
  <div class="auth-wrapper">
    <div class="auth-card glass-panel">
      <div class="auth-header">
        <div class="auth-logo">♻️</div>
        <h1 class="auth-title">Eco-Share</h1>
        <p class="auth-subtitle">Gabung bersama komunitas ramah lingkungan</p>
      </div>

      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label class="form-label" for="nama">NAMA LENGKAP</label>
          <input 
            type="text" 
            id="nama" 
            v-model="nama" 
            class="form-input" 
            placeholder="John Doe" 
            required 
          />
        </div>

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

        <div class="form-group">
          <label class="form-label">PERAN AKUN (ROLE)</label>
          <div class="role-selector">
            <div 
              :class="['role-option', { selected: peran === 'penyewa' }]" 
              @click="peran = 'penyewa'"
            >
              <div class="role-icon">🛒</div>
              <div class="role-title">Penyewa</div>
              <div class="role-desc">Mencari & meminjam barang</div>
            </div>
            
            <div 
              :class="['role-option owner-role', { selected: peran === 'pemilik' }]" 
              @click="peran = 'pemilik'"
            >
              <div class="role-icon">📦</div>
              <div class="role-title">Pemilik</div>
              <div class="role-desc">Menyediakan & menyewakan barang</div>
            </div>
          </div>
        </div>

        <button type="submit" class="btn-primary" :class="{ 'btn-blue': peran === 'pemilik' }" :disabled="isLoading">
          <span v-if="isLoading">Mendaftar...</span>
          <span v-else>Buat Akun Baru</span>
        </button>
      </form>

      <div class="auth-footer">
        Sudah memiliki akun? 
        <span class="auth-link" @click="goToLogin">Masuk</span>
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
const nama = ref('');
const email = ref('');
const password = ref('');
const peran = ref('penyewa'); // default role
const isLoading = ref(false);

const handleRegister = async () => {
  isLoading.value = true;
  try {
    await ApiService.register(nama.value, email.value, password.value, peran.value);
    showToast('Registrasi berhasil! Silakan masuk dengan akun Anda.', 'success');
    router.push({ name: 'Login' });
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    isLoading.value = false;
  }
};

const goToLogin = () => {
  router.push({ name: 'Login' });
};
</script>
