const AuthService = require('../services/authService');

class AuthController {
    static async register(req, res, next) {
        try {
            const { nama, email, kata_sandi, peran } = req.body;
            if (!nama || !email || !kata_sandi || !peran) {
                return res.status(400).json({ error: 'Semua field (nama, email, kata_sandi, peran) wajib diisi' });
            }
            if (peran !== 'penyewa' && peran !== 'pemilik') {
                return res.status(400).json({ error: 'Peran harus berupa penyewa atau pemilik' });
            }
            const user = await AuthService.register(nama, email, kata_sandi, peran);
            res.status(201).json({
                message: 'Registrasi berhasil',
                data: user
            });
        } catch (error) {
            next(error);
        }
    }

    static async login(req, res, next) {
        try {
            const { email, kata_sandi } = req.body;
            if (!email || !kata_sandi) {
                return res.status(400).json({ error: 'Email dan kata sandi wajib diisi' });
            }
            const data = await AuthService.login(email, kata_sandi);
            res.status(200).json({
                message: 'Login berhasil',
                data
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = AuthController;
