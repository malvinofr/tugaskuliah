const db = require('../config/db');

class RentalService {
    static async rentItem(id_penyewa, id_barang, jumlah, hari) {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();

            const [items] = await connection.execute(
                'SELECT * FROM barang WHERE id = ? FOR UPDATE',
                [id_barang]
            );

            if (items.length === 0) {
                const error = new Error('Barang tidak ditemukan');
                error.statusCode = 404;
                throw error;
            }

            const item = items[0];

            if (item.stok < jumlah) {
                const error = new Error('Stok barang tidak mencukupi');
                error.statusCode = 400;
                throw error;
            }

            const total_harga = item.harga_per_hari * jumlah * hari;

            await connection.execute(
                'UPDATE barang SET stok = stok - ? WHERE id = ?',
                [jumlah, id_barang]
            );

            const tanggal_pinjam = new Date();
            const tanggal_kembali = new Date(tanggal_pinjam);
            tanggal_kembali.setDate(tanggal_kembali.getDate() + parseInt(hari));

            const [result] = await connection.execute(
                `INSERT INTO transaksi 
                (id_penyewa, id_barang, jumlah, total_harga, status, tanggal_pinjam, tanggal_kembali) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [id_penyewa, id_barang, jumlah, total_harga, 'dipinjam', tanggal_pinjam, tanggal_kembali]
            );

            await connection.commit();

            return {
                id_transaksi: result.insertId,
                id_barang,
                jumlah,
                total_harga,
                tanggal_pinjam,
                tanggal_kembali,
                status: 'dipinjam'
            };

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async getRentalHistory(id_penyewa) {
        const [history] = await db.execute(
            `SELECT t.id, t.jumlah, t.total_harga, t.status, t.tanggal_pinjam, t.tanggal_kembali, b.nama AS nama_barang 
             FROM transaksi t 
             JOIN barang b ON t.id_barang = b.id 
             WHERE t.id_penyewa = ? 
             ORDER BY t.dibuat_pada DESC`,
            [id_penyewa]
        );
        return history;
    }
}

module.exports = RentalService;
