<template>
  <div class="notification-container">
    <div 
      v-for="toast in toasts" 
      :key="toast.id" 
      :class="['toast', `toast-${toast.type}`]"
    >
      <div class="toast-icon">
        <span v-if="toast.type === 'success'">✓</span>
        <span v-else-if="toast.type === 'error'">⚠</span>
        <span v-else>ℹ</span>
      </div>
      <div class="toast-content">
        <div class="toast-title">{{ toast.title }}</div>
        <div class="toast-message">{{ toast.message }}</div>
      </div>
      <button class="toast-close" @click="close(toast.id)">×</button>
    </div>
  </div>
</template>

<script setup>
import { notifications, dismissToast } from '../services/notification';

const toasts = notifications;

const close = (id) => {
  dismissToast(id);
};
</script>
