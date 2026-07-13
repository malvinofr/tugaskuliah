import { ref } from 'vue';

export const notifications = ref([]);

export function showToast(message, type = 'success', duration = 4000) {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 7);
    const title = type === 'success' ? 'Sukses' : type === 'error' ? 'Kesalahan' : 'Peringatan';
    
    notifications.value.push({
        id,
        title,
        message,
        type
    });

    setTimeout(() => {
        dismissToast(id);
    }, duration);
}

export function dismissToast(id) {
    notifications.value = notifications.value.filter(item => item.id !== id);
}
