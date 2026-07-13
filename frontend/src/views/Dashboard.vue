<template>
  <div class="app-container">
    <!-- Navbar Header -->
    <nav class="navbar glass-panel">
      <div class="brand">
        <span class="brand-leaf">🌱</span> Eco-Share
      </div>
      <div class="nav-user" v-if="currentUser">
        <div class="user-info">
          <span class="user-name">{{ currentUser.nama }}</span>
          <span :class="['user-role', { owner: currentUser.peran === 'pemilik' }]">
            {{ currentUser.peran === 'pemilik' ? 'Pemilik Barang' : 'Penyewa' }}
          </span>
        </div>
        <button class="btn-logout" @click="handleLogout">Keluar</button>
      </div>
    </nav>

    <!-- Dashboard Content -->
    <div class="dashboard-container">
      
      <!-- Top Section Info -->
      <div class="dashboard-header glass-panel">
        <div class="dashboard-title">
          <h2>Dashboard {{ currentUser?.peran === 'pemilik' ? 'Pemilik Inventaris' : 'Katalog Peminjaman' }}</h2>
          <p>Kelola dan pinjam barang-barang ramah lingkungan untuk masa depan bumi.</p>
        </div>
        <div class="dashboard-actions" v-if="currentUser?.peran === 'pemilik'">
          <button class="btn-primary btn-blue" @click="openAddItemModal">
            ✚ Tambah Barang Baru
          </button>
        </div>
      </div>

      <!-- Main Section Grid -->
      <div :class="['section-grid', { renter: currentUser?.peran === 'penyewa' }]">
        
        <!-- Left Panel: Catalog list (Both Penyewa and Pemilik see it) -->
        <div class="section-panel glass-panel">
          <div class="section-header">
            <h3 class="section-title">Katalog Barang</h3>
            <span style="font-size: 0.85rem; color: var(--text-secondary)">
              {{ items.length }} Barang Tersedia
            </span>
          </div>

          <div v-if="isLoadingItems" class="empty-state">
            <div class="empty-icon">⏳</div>
            <p>Memuat data barang...</p>
          </div>

          <div v-else-if="items.length === 0" class="empty-state">
            <div class="empty-icon">📦</div>
            <p>Belum ada barang terdaftar.</p>
          </div>

          <div v-else class="items-grid">
            <div v-for="item in items" :key="item.id" class="item-card glass-panel">
              <span :class="['item-badge', item.stok > 0 ? 'badge-available' : 'badge-outofstock']">
                {{ item.stok > 0 ? 'Tersedia' : 'Habis' }}
              </span>
              <div class="item-icon-wrapper">
                {{ getItemEmoji(item.nama) }}
              </div>
              <div class="item-info">
                <h4 class="item-name" :title="item.nama">{{ item.nama }}</h4>
                <div class="item-price">
                  Rp {{ formatNumber(item.harga_per_hari) }}
                  <span class="item-price-label">/ hari</span>
                </div>
              </div>
              <div class="item-stock">
                <span>Stok saat ini:</span>
                <strong>{{ item.stok }} unit</strong>
              </div>
              
              <button 
                v-if="currentUser?.peran === 'penyewa'"
                class="btn-rent-card" 
                :disabled="item.stok <= 0"
                @click="openRentModal(item)"
              >
                {{ item.stok > 0 ? 'Pinjam Sekarang' : 'Stok Habis' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Right Panel: Rental History (Only for Penyewa) -->
        <div v-if="currentUser?.peran === 'penyewa'" class="section-panel glass-panel">
          <div class="section-header">
            <h3 class="section-title">Riwayat Transaksi</h3>
            <span style="font-size: 0.85rem; color: var(--text-secondary)">
              {{ history.length }} Penyewaan
            </span>
          </div>

          <div v-if="isLoadingHistory" class="empty-state">
            <div class="empty-icon">⏳</div>
            <p>Memuat riwayat transaksi...</p>
          </div>

          <div v-else-if="history.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <p>Anda belum pernah melakukan peminjaman.</p>
          </div>

          <div v-else class="history-container">
            <div v-for="rent in history" :key="rent.id" class="history-card">
              <div class="history-top">
                <div>
                  <div class="history-item-name">{{ rent.nama_barang }}</div>
                  <div class="history-qty">Jumlah: {{ rent.jumlah }} unit</div>
                </div>
                <span :class="['status-badge', rent.status === 'dipinjam' ? 'status-rented' : 'status-returned']">
                  {{ rent.status }}
                </span>
              </div>
              
              <div class="history-details">
                <div class="history-date">
                  Pinjam: <span>{{ formatDate(rent.tanggal_pinjam) }}</span>
                </div>
                <div class="history-date">
                  Kembali: <span>{{ formatDate(rent.tanggal_kembali) }}</span>
                </div>
              </div>

              <div class="history-total">
                <span style="font-size: 0.75rem; color: var(--text-secondary); display: block">Total Bayar:</span>
                <span class="history-total-price">Rp {{ formatNumber(rent.total_harga) }}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Modal: Sewa Barang (Renter) -->
    <div v-if="showRentModal && selectedItem" class="modal-overlay" @click.self="closeRentModal">
      <div class="modal-content glass-panel">
        <div class="modal-header">
          <h3 class="modal-title">Formulir Peminjaman</h3>
          <button class="btn-close" @click="closeRentModal">&times;</button>
        </div>
        
        <div class="modal-body">
          <div style="text-align: center; font-size: 1.1rem; font-weight: 600; color: var(--accent-green)">
            {{ selectedItem.nama }}
          </div>
          
          <div class="form-group">
            <label class="form-label">HARGA SEWA PER HARI</label>
            <div style="font-size: 1.1rem; font-weight: 700">
              Rp {{ formatNumber(selectedItem.harga_per_hari) }}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="rent-qty">JUMLAH BARANG (Tersedia: {{ selectedItem.stok }})</label>
            <input 
              type="number" 
              id="rent-qty" 
              v-model.number="rentQty" 
              class="form-input" 
              min="1" 
              :max="selectedItem.stok"
              required 
            />
            <span v-if="rentQty > selectedItem.stok" style="color: var(--error); font-size: 0.8rem; font-weight: 600; margin-top: 0.25rem; display: block">
              ⚠ Jumlah melebihi stok yang tersedia!
            </span>
          </div>

          <div class="form-group">
            <label class="form-label" for="rent-days">DURASI PINJAM (HARI)</label>
            <input 
              type="number" 
              id="rent-days" 
              v-model.number="rentDays" 
              class="form-input" 
              min="1" 
              required 
            />
          </div>

          <div class="rental-summary-box">
            <div class="summary-row">
              <span>Biaya Harian</span>
              <span>Rp {{ formatNumber(selectedItem.harga_per_hari) }}</span>
            </div>
            <div class="summary-row">
              <span>Jumlah Unit</span>
              <span>x {{ rentQty || 0 }}</span>
            </div>
            <div class="summary-row">
              <span>Durasi Peminjaman</span>
              <span>x {{ rentDays || 0 }} Hari</span>
            </div>
            <div class="summary-row total">
              <span>Total Harga</span>
              <span>Rp {{ formatNumber(calculatedTotal) }}</span>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeRentModal" :disabled="isSubmittingRent">Batal</button>
          <button 
            class="btn-primary" 
            @click="submitRent" 
            :disabled="isSubmittingRent || !isRentValid"
          >
            <span v-if="isSubmittingRent">Memproses...</span>
            <span v-else>Konfirmasi Peminjaman</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Tambah Barang Baru (Owner) -->
    <div v-if="showAddItemModal" class="modal-overlay" @click.self="closeAddItemModal">
      <div class="modal-content glass-panel">
        <div class="modal-header">
          <h3 class="modal-title">Tambah Barang Baru</h3>
          <button class="btn-close" @click="closeAddItemModal">&times;</button>
        </div>
        
        <form @submit.prevent="submitAddItem">
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label" for="item-name">NAMA BARANG</label>
              <input 
                type="text" 
                id="item-name" 
                v-model="newItemName" 
                class="form-input focus-blue" 
                placeholder="Contoh: Lampu Tenaga Surya" 
                required 
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="item-stok">STOK AWAL</label>
              <input 
                type="number" 
                id="item-stok" 
                v-model.number="newItemStok" 
                class="form-input focus-blue" 
                min="0" 
                required 
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="item-price">HARGA SEWA PER HARI (RP)</label>
              <input 
                type="number" 
                id="item-price" 
                v-model.number="newItemPrice" 
                class="form-input focus-blue" 
                min="0" 
                placeholder="10000"
                required 
              />
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-cancel" @click="closeAddItemModal" :disabled="isSubmittingItem">Batal</button>
            <button 
              type="submit" 
              class="btn-primary btn-blue" 
              :disabled="isSubmittingItem"
            >
              <span v-if="isSubmittingItem">Menyimpan...</span>
              <span v-else>Simpan Barang</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import ApiService from '../services/api';
import { showToast } from '../services/notification';

const router = useRouter();
const currentUser = ref(null);
const items = ref([]);
const history = ref([]);

// State loaders
const isLoadingItems = ref(false);
const isLoadingHistory = ref(false);

// Rent Modal State
const showRentModal = ref(false);
const selectedItem = ref(null);
const rentQty = ref(1);
const rentDays = ref(1);
const isSubmittingRent = ref(false);

// Add Item Modal State
const showAddItemModal = ref(false);
const newItemName = ref('');
const newItemStok = ref(1);
const newItemPrice = ref(0);
const isSubmittingItem = ref(false);

onMounted(() => {
  currentUser.value = ApiService.getCurrentUser();
  if (!currentUser.value) {
    router.push({ name: 'Login' });
    return;
  }
  
  loadItems();
  if (currentUser.value.peran === 'penyewa') {
    loadHistory();
  }
});

const loadItems = async () => {
  isLoadingItems.value = true;
  try {
    items.value = await ApiService.getItems();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    isLoadingItems.value = false;
  }
};

const loadHistory = async () => {
  isLoadingHistory.value = true;
  try {
    history.value = await ApiService.getRentalHistory();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    isLoadingHistory.value = false;
  }
};

// Log Out Handler
const handleLogout = () => {
  ApiService.logout();
  showToast('Anda telah keluar dari aplikasi.', 'info');
  router.push({ name: 'Login' });
};

// Rent logic
const openRentModal = (item) => {
  selectedItem.value = item;
  rentQty.value = 1;
  rentDays.value = 1;
  showRentModal.value = true;
};

const closeRentModal = () => {
  showRentModal.value = false;
  selectedItem.value = null;
};

const calculatedTotal = computed(() => {
  if (!selectedItem.value) return 0;
  const qty = Number(rentQty.value) || 0;
  const days = Number(rentDays.value) || 0;
  return qty * days * selectedItem.value.harga_per_hari;
});

const isRentValid = computed(() => {
  if (!selectedItem.value) return false;
  const qty = Number(rentQty.value);
  const days = Number(rentDays.value);
  return qty > 0 && qty <= selectedItem.value.stok && days > 0;
});

const submitRent = async () => {
  if (!isRentValid.value) return;
  isSubmittingRent.value = true;
  try {
    await ApiService.rentItem(selectedItem.value.id, rentQty.value, rentDays.value);
    showToast('Transaksi peminjaman berhasil dicatat!', 'success');
    closeRentModal();
    // Refresh catalog & history
    await loadItems();
    await loadHistory();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    isSubmittingRent.value = false;
  }
};

// Add Item logic
const openAddItemModal = () => {
  newItemName.value = '';
  newItemStok.value = 1;
  newItemPrice.value = 0;
  showAddItemModal.value = true;
};

const closeAddItemModal = () => {
  showAddItemModal.value = false;
};

const submitAddItem = async () => {
  if (!newItemName.value || newItemStok.value < 0 || newItemPrice.value < 0) {
    showToast('Silakan isi seluruh formulir dengan benar.', 'error');
    return;
  }
  isSubmittingItem.value = true;
  try {
    await ApiService.createItem(newItemName.value, newItemStok.value, newItemPrice.value);
    showToast('Barang baru berhasil ditambahkan ke katalog!', 'success');
    closeAddItemModal();
    await loadItems(); // Refresh catalog
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    isSubmittingItem.value = false;
  }
};

// Helpers
const formatNumber = (num) => {
  return Number(num).toLocaleString('id-ID');
};

const formatDate = (dateStr) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateStr).toLocaleDateString('id-ID', options);
};

const getItemEmoji = (name) => {
  const n = name.toLowerCase();
  if (n.includes('surya') || n.includes('solar')) return '☀️';
  if (n.includes('sepeda') || n.includes('bike') || n.includes('sepeda listrik')) return '🚲';
  if (n.includes('komposter') || n.includes('pupuk')) return '🌱';
  if (n.includes('generator') || n.includes('listrik')) return '🔌';
  if (n.includes('air') || n.includes('saring') || n.includes('filter')) return '💧';
  return '📦';
};
</script>
