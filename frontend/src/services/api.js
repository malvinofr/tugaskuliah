const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class ApiService {
    static getToken() {
        return localStorage.getItem('eco_token');
    }

    static setToken(token) {
        localStorage.setItem('eco_token', token);
    }

    static getCurrentUser() {
        const userStr = localStorage.getItem('eco_user');
        return userStr ? JSON.parse(userStr) : null;
    }

    static setCurrentUser(user) {
        localStorage.setItem('eco_user', JSON.stringify(user));
    }

    static logout() {
        localStorage.removeItem('eco_token');
        localStorage.removeItem('eco_user');
    }

    static async request(endpoint, options = {}) {
        const url = `${API_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers,
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                // Return a uniform error format
                const errorMessage = data.error || `Error ${response.status}: Terjadi kesalahan pada server`;
                const error = new Error(errorMessage);
                error.status = response.status;
                throw error;
            }

            return data;
        } catch (error) {
            if (!error.status) {
                // Network or other generic client error
                error.message = 'Gagal terhubung ke server. Pastikan server backend Anda berjalan.';
            }
            throw error;
        }
    }

    static async login(email, kata_sandi) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, kata_sandi }),
        });
        if (response.data && response.data.token) {
            this.setToken(response.data.token);
            this.setCurrentUser(response.data.user);
        }
        return response.data;
    }

    static async register(nama, email, kata_sandi, peran) {
        return await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ nama, email, kata_sandi, peran }),
        });
    }

    static async getItems() {
        const response = await this.request('/items', {
            method: 'GET',
        });
        return response.data;
    }

    static async createItem(nama, stok, harga_per_hari) {
        const response = await this.request('/items', {
            method: 'POST',
            body: JSON.stringify({ nama, stok, harga_per_hari }),
        });
        return response.data;
    }

    static async rentItem(id_barang, jumlah, hari) {
        const response = await this.request('/rentals', {
            method: 'POST',
            body: JSON.stringify({ id_barang, jumlah, hari }),
        });
        return response.data;
    }

    static async getRentalHistory() {
        const response = await this.request('/rentals/history', {
            method: 'GET',
        });
        return response.data;
    }
}

export default ApiService;
