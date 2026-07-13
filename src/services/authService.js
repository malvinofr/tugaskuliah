const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

class AuthService {
    static async register(nama, email, kata_sandi, peran) {
        const [existingUser] = await db.execute('SELECT id FROM pengguna WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            const error = new Error('Email sudah terdaftar');
            error.statusCode = 400;
            throw error;
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(kata_sandi, saltRounds);

        const [result] = await db.execute(
            'INSERT INTO pengguna (nama, email, kata_sandi, peran) VALUES (?, ?, ?, ?)',
            [nama, email, hashedPassword, peran]
        );

        return {
            id: result.insertId,
            nama,
            email,
            peran
        };
    }

    static async login(email, kata_sandi) {
        const [users] = await db.execute('SELECT * FROM pengguna WHERE email = ?', [email]);
        if (users.length === 0) {
            const error = new Error('Email atau kata sandi salah');
            error.statusCode = 401;
            throw error;
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(kata_sandi, user.kata_sandi);
        if (!isMatch) {
            const error = new Error('Email atau kata sandi salah');
            error.statusCode = 401;
            throw error;
        }

        const payload = {
            id: user.id,
            peran: user.peran
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

        return {
            token,
            user: {
                id: user.id,
                nama: user.nama,
                email: user.email,
                peran: user.peran
            }
        };
    }
}

module.exports = AuthService;
