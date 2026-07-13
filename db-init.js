const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDB() {
    console.log('Connecting to MySQL...');
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || ''
    });

    console.log('Creating database if not exists...');
    const dbName = process.env.DB_NAME || 'eco-share';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);

    console.log('Creating table `pengguna`...');
    await connection.query(`
        CREATE TABLE IF NOT EXISTS pengguna (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nama VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            kata_sandi VARCHAR(255) NOT NULL,
            peran ENUM('penyewa', 'pemilik') NOT NULL,
            dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('Creating table `barang`...');
    await connection.query(`
        CREATE TABLE IF NOT EXISTS barang (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nama VARCHAR(255) NOT NULL,
            stok INT NOT NULL DEFAULT 0,
            harga_per_hari DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
            dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('Creating table `transaksi`...');
    await connection.query(`
        CREATE TABLE IF NOT EXISTS transaksi (
            id INT AUTO_INCREMENT PRIMARY KEY,
            id_penyewa INT NOT NULL,
            id_barang INT NOT NULL,
            jumlah INT NOT NULL DEFAULT 1,
            total_harga DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
            status VARCHAR(50) NOT NULL DEFAULT 'dipinjam',
            tanggal_pinjam DATETIME NOT NULL,
            tanggal_kembali DATETIME NOT NULL,
            dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (id_penyewa) REFERENCES pengguna(id) ON DELETE CASCADE,
            FOREIGN KEY (id_barang) REFERENCES barang(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Check if items table is empty
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM barang');
    if (rows[0].count === 0) {
        console.log('Seeding initial items...');
        await connection.query(`
            INSERT INTO barang (nama, stok, harga_per_hari) VALUES 
            ('Panel Surya Portable 100W', 5, 50000.00),
            ('Generator Listrik EcoFlow 500W', 3, 120000.00),
            ('Komposter Pupuk Organik Rotasi', 10, 15000.00),
            ('E-Bike Sepeda Listrik Selis', 4, 75000.00),
            ('Penyaring Air Tenaga Surya', 2, 90000.00);
        `);
        console.log('Seeding completed.');
    } else {
        console.log('Database already has items. Skipping seed.');
    }

    await connection.end();
    console.log('Database initialization successful.');
}

initDB().catch(err => {
    console.error('Database initialization failed:', err);
    process.exit(1);
});
