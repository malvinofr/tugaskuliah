const db = require('../config/db');

class ItemController {
    static async getAllItems(req, res, next) {
        try {
            const [items] = await db.execute('SELECT * FROM barang ORDER BY dibuat_pada DESC');
            res.status(200).json({
                message: 'Berhasil mendapatkan daftar barang',
                data: items
            });
        } catch (error) {
            next(error);
        }
    }

    static async createItem(req, res, next) {
        try {
            const { nama, stok, harga_per_hari } = req.body;
            if (!nama || stok === undefined || harga_per_hari === undefined) {
                return res.status(400).json({ error: 'Semua field (nama, stok, harga_per_hari) wajib diisi' });
            }
            if (stok < 0 || harga_per_hari < 0) {
                return res.status(400).json({ error: 'Stok dan harga per hari tidak boleh bernilai negatif' });
            }
            
            const [result] = await db.execute(
                'INSERT INTO barang (nama, stok, harga_per_hari) VALUES (?, ?, ?)',
                [nama, parseInt(stok), parseFloat(harga_per_hari)]
            );
            
            res.status(201).json({
                message: 'Barang berhasil ditambahkan',
                data: {
                    id: result.insertId,
                    nama,
                    stok: parseInt(stok),
                    harga_per_hari: parseFloat(harga_per_hari)
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = ItemController;
