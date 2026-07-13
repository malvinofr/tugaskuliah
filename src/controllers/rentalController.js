const RentalService = require('../services/rentalService');

class RentalController {
    static async rentItem(req, res, next) {
        try {
            const { id_barang, jumlah, hari } = req.body;
            const id_penyewa = req.user.id; // decodes from verifyToken middleware

            if (!id_barang || !jumlah || !hari) {
                return res.status(400).json({ error: 'Semua field (id_barang, jumlah, hari) wajib diisi' });
            }

            if (jumlah <= 0 || hari <= 0) {
                return res.status(400).json({ error: 'Jumlah barang dan durasi sewa harus lebih besar dari 0' });
            }

            const rental = await RentalService.rentItem(id_penyewa, id_barang, parseInt(jumlah), parseInt(hari));
            res.status(201).json({
                message: 'Peminjaman berhasil',
                data: rental
            });
        } catch (error) {
            next(error);
        }
    }

    static async getRentalHistory(req, res, next) {
        try {
            const id_penyewa = req.user.id; // decodes from verifyToken middleware
            const history = await RentalService.getRentalHistory(id_penyewa);
            res.status(200).json({
                message: 'Berhasil mendapatkan riwayat peminjaman',
                data: history
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = RentalController;
