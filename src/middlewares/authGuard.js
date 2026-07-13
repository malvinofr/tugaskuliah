const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Expects "Bearer <token>"

    if (!token) {
        return res.status(401).json({ error: 'Akses ditolak. Token tidak disediakan' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eco-share-secret-key-1234');
        req.user = decoded; // Contains id and peran
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Token tidak valid atau kedaluwarsa' });
    }
};

const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.peran)) {
            return res.status(403).json({ error: 'Anda tidak memiliki akses untuk tindakan ini' });
        }
        next();
    };
};

module.exports = {
    verifyToken,
    restrictTo
};
